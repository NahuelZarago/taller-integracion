import { prisma } from '../lib/prisma.js';

/**
 * Reglas del pedido (HU-09).
 *
 * Confirmar un pedido es el momento en que el carrito deja de ser una
 * intencion y pasa a ser un compromiso. Por eso aca pasan tres cosas
 * que no pasan en ningun otro lado del sistema:
 *
 *   1. Se congelan el precio y el nombre de cada producto en LineaPedido.
 *      Si manana sube el precio o se renombra el producto, el pedido
 *      viejo sigue diciendo lo que se cobro y que se compro.
 *
 *   2. Se copia la direccion como texto en Pedido.direccionEnvio, en vez
 *      de apuntar a Direccion. Si el cliente despues la edita o la borra,
 *      el pedido conserva adonde se envio.
 *
 *   3. Sale el stock, con un MovimientoStock de SALIDA_VENTA por linea.
 *      Sale al confirmar y no al aprobarse el pago, para que dos clientes
 *      no puedan comprar la misma ultima unidad mientras uno esta pagando.
 *      Si el pago no prospera, el stock se devuelve con un movimiento de
 *      LIBERACION_RETENIDO; el movimiento original nunca se borra ni se
 *      edita, porque el inventario tiene que seguir siendo auditable.
 *
 * Todo esto ocurre dentro de una sola transaccion: o queda el pedido
 * entero con su stock descontado y su carrito vaciado, o no queda nada.
 */

function error(status, mensaje) {
  const e = new Error(mensaje);
  e.status = status;
  return e;
}

/**
 * Arma el texto que se guarda en el pedido a partir de la direccion
 * elegida. Lo que se guarda es esto, no el id.
 */
function direccionComoTexto(d) {
  const partes = [
    `${d.calle} ${d.numero}`,
    d.pisoDepto,
    d.ciudad,
    d.provincia,
    `CP ${d.codigoPostal}`,
  ];
  return partes.filter(Boolean).join(', ').slice(0, 300);
}

/**
 * Numero visible del pedido: PMC-2026-00001.
 *
 * Se calcula contando los pedidos del año dentro de la transaccion. Con
 * tres personas probando alcanza; si alguna vez dos pedidos cayeran en
 * el mismo milisegundo, el @unique de la columna rechaza el segundo y el
 * cliente reintenta. No vale la pena una secuencia aparte para esto.
 */
async function siguienteNumero(tx) {
  const anio = new Date().getFullYear();
  const desde = new Date(anio, 0, 1);
  const hasta = new Date(anio + 1, 0, 1);

  const cuantos = await tx.pedido.count({
    where: { fecha: { gte: desde, lt: hasta } },
  });

  return `PMC-${anio}-${String(cuantos + 1).padStart(5, '0')}`;
}

/**
 * Stock disponible de varios productos, calculado con el cliente de la
 * transaccion para que la lectura vea lo mismo que la escritura.
 */
async function stockEnTransaccion(tx, productoIds) {
  const filas = await tx.movimientoStock.groupBy({
    by: ['productoId'],
    where: { productoId: { in: productoIds } },
    _sum: { cantidad: true },
  });

  const mapa = new Map(productoIds.map((id) => [id, 0]));
  for (const f of filas) mapa.set(f.productoId, f._sum.cantidad ?? 0);
  return mapa;
}

/**
 * Convierte el carrito del usuario en un pedido.
 *
 * Solo para usuarios con sesion: un visitante tiene que ingresar antes
 * de comprar, porque el pedido necesita a quien facturarle y adonde
 * enviarlo. El carrito del visitante ya se traslada solo al ingresar
 * (RF-21), asi que no pierde lo que habia elegido.
 */
export async function confirmar({ usuarioId, direccionId }) {
  const carrito = await prisma.carritoDeCompras.findUnique({
    where: { usuarioId },
    include: {
      items: {
        orderBy: { agregadoEn: 'asc' },
        include: {
          producto: {
            select: { id: true, nombre: true, precio: true, activo: true },
          },
        },
      },
    },
  });

  if (!carrito || carrito.items.length === 0) {
    throw error(400, 'Tu carrito esta vacio.');
  }

  const direccion = await prisma.direccion.findUnique({
    where: { id: direccionId },
  });

  if (!direccion || direccion.usuarioId !== usuarioId) {
    throw error(404, 'No encontramos esa direccion entre las tuyas.');
  }

  // Productos dados de baja mientras estaban en el carrito.
  const inactivos = carrito.items.filter((i) => !i.producto.activo);
  if (inactivos.length > 0) {
    const nombres = inactivos.map((i) => i.producto.nombre).join(', ');
    throw error(409, `Ya no vendemos: ${nombres}. Sacalos del carrito para seguir.`);
  }

  return prisma.$transaction(async (tx) => {
    const ids = carrito.items.map((i) => i.productoId);
    const stocks = await stockEnTransaccion(tx, ids);

    // Se vuelve a controlar el stock aca adentro, aunque el carrito ya
    // lo controle al agregar. Entre que el cliente armo el carrito y
    // que confirmo pudo pasar media hora y otro pudo llevarse lo ultimo.
    const sinStock = carrito.items.filter(
      (i) => (stocks.get(i.productoId) ?? 0) < i.cantidad
    );

    if (sinStock.length > 0) {
      const detalle = sinStock
        .map((i) => `${i.producto.nombre} (quedan ${stocks.get(i.productoId) ?? 0})`)
        .join(', ');
      throw error(409, `No alcanza el stock de: ${detalle}. Ajusta las cantidades.`);
    }

    let subtotal = 0;
    const lineas = carrito.items.map((i) => {
      const precioUnitario = Number(i.producto.precio);
      subtotal += precioUnitario * i.cantidad;

      return {
        cantidad: i.cantidad,
        nombreProducto: i.producto.nombre,
        precioUnitario,
        productoId: i.productoId,
      };
    });

    // Descuento y costo de envio quedan en cero en esta historia.
    // Los cupones y las promociones son del Sprint 5 y entran por aca,
    // restando sobre subtotal antes de calcular el total. El costo de
    // envio se carga cuando el administrador despacha.
    const descuento = 0;
    const costoEnvio = 0;
    const total = subtotal - descuento + costoEnvio;

    const numero = await siguienteNumero(tx);

    const pedido = await tx.pedido.create({
      data: {
        numero,
        subtotal,
        descuento,
        costoEnvio,
        total,
        direccionEnvio: direccionComoTexto(direccion),
        usuarioId,
        lineas: { create: lineas },
        pago: {
          create: {
            monto: total,
            metodo: 'Mercado Pago',
            // estado queda PENDIENTE hasta que Mercado Pago avise.
          },
        },
      },
      include: { lineas: true, pago: true },
    });

    // Un movimiento por linea, con la justificacion apuntando al pedido.
    // Asi el dia que alguien pregunte por que un producto bajo de 50 a
    // 48, el movimiento dice exactamente cual fue la venta.
    await tx.movimientoStock.createMany({
      data: lineas.map((l) => ({
        tipo: 'SALIDA_VENTA',
        cantidad: -l.cantidad,
        justificacion: `Venta del pedido ${numero}`,
        productoId: l.productoId,
        usuarioId,
      })),
    });

    // El carrito se vacia, no se borra: el cliente sigue teniendo el suyo.
    await tx.itemCarrito.deleteMany({ where: { carritoId: carrito.id } });

    return pedido;
  });
}

/**
 * Los pedidos del cliente, del mas nuevo al mas viejo.
 */
export async function listarDelUsuario(usuarioId) {
  const pedidos = await prisma.pedido.findMany({
    where: { usuarioId },
    orderBy: { fecha: 'desc' },
    include: {
      lineas: { select: { cantidad: true } },
      pago: { select: { estado: true } },
    },
  });

  return pedidos.map((p) => ({
    id: p.id,
    numero: p.numero,
    estado: p.estado,
    fecha: p.fecha,
    total: Number(p.total),
    cantidadArticulos: p.lineas.reduce((acc, l) => acc + l.cantidad, 0),
    estadoPago: p.pago?.estado ?? null,
  }));
}

/**
 * Detalle de un pedido. El cliente ve los suyos; el administrador, todos.
 */
export async function verDetalle(pedidoId, usuario) {
  const pedido = await prisma.pedido.findUnique({
    where: { id: pedidoId },
    include: {
      lineas: true,
      pago: true,
      envio: { include: { eventos: { orderBy: { fecha: 'asc' } } } },
    },
  });

  if (!pedido) throw error(404, 'No encontramos ese pedido.');

  const esDueno = pedido.usuarioId === Number(usuario.id);
  if (!esDueno && usuario.rol !== 'ADMINISTRADOR') {
    throw error(403, 'Ese pedido no es tuyo.');
  }

  return {
    id: pedido.id,
    numero: pedido.numero,
    estado: pedido.estado,
    fecha: pedido.fecha,
    direccionEnvio: pedido.direccionEnvio,
    subtotal: Number(pedido.subtotal),
    descuento: Number(pedido.descuento),
    costoEnvio: Number(pedido.costoEnvio),
    total: Number(pedido.total),
    lineas: pedido.lineas.map((l) => ({
      productoId: l.productoId,
      nombre: l.nombreProducto,
      precioUnitario: Number(l.precioUnitario),
      cantidad: l.cantidad,
      importe: Number(l.precioUnitario) * l.cantidad,
    })),
    pago: pedido.pago
      ? {
          estado: pedido.pago.estado,
          metodo: pedido.pago.metodo,
          monto: Number(pedido.pago.monto),
          motivoRechazo: pedido.pago.motivoRechazo,
        }
      : null,
    envio: pedido.envio
      ? {
          estado: pedido.envio.estado,
          correo: pedido.envio.correo,
          numeroSeguimiento: pedido.envio.numeroSeguimiento,
          eventos: pedido.envio.eventos.map((e) => ({
            estado: e.estado,
            descripcion: e.descripcion,
            fecha: e.fecha,
          })),
        }
      : null,
  };
}

/**
 * Cancela un pedido que todavia no se pago y devuelve el stock.
 *
 * El movimiento original de SALIDA_VENTA no se toca. Se agrega uno de
 * LIBERACION_RETENIDO con la cantidad en positivo, asi la suma vuelve a
 * dar lo de antes y queda registrado que paso.
 *
 * OJO con el limite: esto cubre la cancelacion que pide el cliente. La
 * retencion y liberacion automatica cuando Mercado Pago rechaza un pago
 * es HU-10, de Gonzalo (RF-41 y RF-42). Cuando la escriba, que reuse
 * esta funcion en vez de escribir otra: el stock tiene que volver de una
 * sola manera, no de dos parecidas.
 */
export async function cancelar(pedidoId, usuario) {
  const pedido = await prisma.pedido.findUnique({
    where: { id: pedidoId },
    include: { lineas: true },
  });

  if (!pedido) throw error(404, 'No encontramos ese pedido.');

  const esDueno = pedido.usuarioId === Number(usuario.id);
  if (!esDueno && usuario.rol !== 'ADMINISTRADOR') {
    throw error(403, 'Ese pedido no es tuyo.');
  }

  if (pedido.estado === 'CANCELADO') {
    throw error(409, 'Ese pedido ya estaba cancelado.');
  }

  // El cliente solo puede arrepentirse antes de pagar. Despues de pagado
  // la cancelacion la maneja el administrador, porque implica reembolso.
  if (pedido.estado !== 'PENDIENTE_DE_PAGO' && usuario.rol !== 'ADMINISTRADOR') {
    throw error(409, 'El pedido ya esta en curso. Escribinos para gestionar la cancelacion.');
  }

  return prisma.$transaction(async (tx) => {
    await tx.movimientoStock.createMany({
      data: pedido.lineas.map((l) => ({
        tipo: 'LIBERACION_RETENIDO',
        cantidad: l.cantidad,
        justificacion: `Cancelacion del pedido ${pedido.numero}`,
        productoId: l.productoId,
        usuarioId: Number(usuario.id),
      })),
    });

    await tx.pago.updateMany({
      where: { pedidoId: pedido.id, estado: 'PENDIENTE' },
      data: { estado: 'RECHAZADO', motivoRechazo: 'Pedido cancelado' },
    });

    return tx.pedido.update({
      where: { id: pedido.id },
      data: { estado: 'CANCELADO' },
    });
  });
}
