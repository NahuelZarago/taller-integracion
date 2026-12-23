import { prisma } from '../lib/prisma.js';
import { stockDeVarios, estadoDeStock } from './stock.service.js';

/**
 * Reglas del carrito (HU-04).
 *
 * Un carrito pertenece a un usuario o a un visitante, nunca a los dos.
 * El del visitante se identifica con un token que guarda el navegador;
 * al iniciar sesion se traslada al del usuario (RF-21).
 *
 * El carrito guarda que producto y cuanto, nunca el precio: muestra
 * siempre el vigente. El precio que se congela es el de LineaPedido,
 * recien al comprar.
 */

function error(status, mensaje) {
  const e = new Error(mensaje);
  e.status = status;
  return e;
}

const incluirItems = {
  items: {
    orderBy: { agregadoEn: 'asc' },
    include: {
      producto: {
        select: { id: true, nombre: true, precio: true, activo: true, stockMinimo: true },
      },
    },
  },
};

/**
 * Devuelve el carrito que corresponde a quien pregunta, y lo crea si
 * todavia no existe. Un usuario con sesion siempre usa el suyo, aunque
 * mande tambien un token de visitante.
 */
export async function obtenerOCrear({ usuarioId, tokenVisitante }) {
  if (usuarioId) {
    const existente = await prisma.carritoDeCompras.findUnique({
      where: { usuarioId },
      include: incluirItems,
    });
    if (existente) return existente;
    return prisma.carritoDeCompras.create({
      data: { usuarioId },
      include: incluirItems,
    });
  }

  if (!tokenVisitante) {
    throw error(400, 'Falta el identificador del carrito.');
  }

  const existente = await prisma.carritoDeCompras.findUnique({
    where: { tokenVisitante },
    include: incluirItems,
  });
  if (existente) return existente;
  return prisma.carritoDeCompras.create({
    data: { tokenVisitante },
    include: incluirItems,
  });
}

/**
 * Arma lo que ve la pantalla: cada item con su precio vigente, su
 * estado de stock y los totales. El stock de todos los productos se
 * calcula en una sola consulta.
 */
export async function resumen(carrito) {
  const ids = carrito.items.map((i) => i.productoId);
  const stocks = await stockDeVarios(ids);

  let subtotal = 0;
  const items = carrito.items.map((i) => {
    const disponible = stocks.get(i.productoId) ?? 0;
    const precio = Number(i.producto.precio);
    const importe = precio * i.cantidad;
    subtotal += importe;

    return {
      productoId: i.productoId,
      nombre: i.producto.nombre,
      precioUnitario: precio,
      cantidad: i.cantidad,
      importe,
      disponible,
      estadoStock: estadoDeStock(disponible, i.producto.stockMinimo),
      // El cliente tiene que enterarse antes del checkout, no despues.
      excedeStock: i.cantidad > disponible,
    };
  });

  return {
    id: carrito.id,
    items,
    cantidadItems: items.reduce((a, i) => a + i.cantidad, 0),
    subtotal,
    // El descuento y el envio se calculan en el checkout, no aca.
    total: subtotal,
    hayProblemas: items.some((i) => i.excedeStock),
  };
}

async function verificarDisponible(productoId, cantidadPedida) {
  const producto = await prisma.producto.findUnique({
    where: { id: productoId },
    select: { id: true, nombre: true, activo: true },
  });

  if (!producto) throw error(404, 'Ese producto no existe.');
  if (!producto.activo) throw error(409, 'Ese producto ya no esta disponible.');

  const stocks = await stockDeVarios([productoId]);
  const disponible = stocks.get(productoId) ?? 0;

  if (disponible <= 0) {
    throw error(409, `${producto.nombre} esta sin stock por el momento.`);
  }
  if (cantidadPedida > disponible) {
    throw error(
      409,
      `Solo quedan ${disponible} unidades de ${producto.nombre}.`
    );
  }
  return producto;
}

/**
 * Agregar suma a lo que ya habia, no lo reemplaza: si el carrito tenia
 * 2 y se agregan 3, quedan 5. Es lo que espera quien vuelve al catalogo.
 */
export async function agregarItem(carrito, { productoId, cantidad }) {
  const yaEstaba = carrito.items.find((i) => i.productoId === productoId);
  const total = (yaEstaba?.cantidad ?? 0) + cantidad;

  await verificarDisponible(productoId, total);

  await prisma.itemCarrito.upsert({
    where: { carritoId_productoId: { carritoId: carrito.id, productoId } },
    update: { cantidad: total },
    create: { carritoId: carrito.id, productoId, cantidad },
  });

  return recargar(carrito.id);
}

export async function cambiarCantidad(carrito, productoId, cantidad) {
  const item = carrito.items.find((i) => i.productoId === productoId);
  if (!item) throw error(404, 'Ese producto no esta en tu carrito.');

  await verificarDisponible(productoId, cantidad);

  await prisma.itemCarrito.update({
    where: { carritoId_productoId: { carritoId: carrito.id, productoId } },
    data: { cantidad },
  });

  return recargar(carrito.id);
}

export async function quitarItem(carrito, productoId) {
  const item = carrito.items.find((i) => i.productoId === productoId);
  if (!item) throw error(404, 'Ese producto no esta en tu carrito.');

  await prisma.itemCarrito.delete({
    where: { carritoId_productoId: { carritoId: carrito.id, productoId } },
  });

  return recargar(carrito.id);
}

export async function vaciar(carrito) {
  await prisma.itemCarrito.deleteMany({ where: { carritoId: carrito.id } });
  return recargar(carrito.id);
}

/**
 * RF-21. Al iniciar sesion, lo que el visitante venia juntando pasa a
 * su cuenta. Si un producto estaba en los dos carritos se queda la
 * cantidad mas alta, no se suman: sumar sorprende al cliente.
 *
 * Va en una transaccion porque son varias escrituras y no puede quedar
 * a medias: o se traslada todo o no se traslada nada.
 */
export async function fusionar(tokenVisitante, usuarioId) {
  const deVisitante = await prisma.carritoDeCompras.findUnique({
    where: { tokenVisitante },
    include: incluirItems,
  });

  const delUsuario = await obtenerOCrear({ usuarioId });

  if (!deVisitante || deVisitante.items.length === 0) {
    if (deVisitante) {
      await prisma.carritoDeCompras.delete({ where: { id: deVisitante.id } });
    }
    return recargar(delUsuario.id);
  }

  const yaTiene = new Map(delUsuario.items.map((i) => [i.productoId, i.cantidad]));

  await prisma.$transaction([
    ...deVisitante.items.map((i) =>
      prisma.itemCarrito.upsert({
        where: { carritoId_productoId: { carritoId: delUsuario.id, productoId: i.productoId } },
        update: { cantidad: Math.max(i.cantidad, yaTiene.get(i.productoId) ?? 0) },
        create: { carritoId: delUsuario.id, productoId: i.productoId, cantidad: i.cantidad },
      })
    ),
    prisma.carritoDeCompras.delete({ where: { id: deVisitante.id } }),
  ]);

  return recargar(delUsuario.id);
}

function recargar(id) {
  return prisma.carritoDeCompras.findUnique({ where: { id }, include: incluirItems });
}
