import * as servicio from '../services/pedido.service.js';
import { confirmarPedidoSchema, idPedidoSchema } from '../schemas/pedido.schema.js';

// Todas las rutas de pedidos exigen sesion, asi que req.usuario siempre
// viene cargado por el middleware. A diferencia del carrito, aca no hay
// visitantes: para comprar hay que estar identificado.

export async function confirmar(req, res, next) {
  try {
    const datos = confirmarPedidoSchema.parse(req.body);
    const pedido = await servicio.confirmar({
      usuarioId: Number(req.usuario.id),
      direccionId: datos.direccionId,
    });

    res.status(201).json({
      id: pedido.id,
      numero: pedido.numero,
      estado: pedido.estado,
      total: Number(pedido.total),
      // El frontend usa esto para mandar al cliente a pagar.
      pagoPendiente: pedido.pago?.estado === 'PENDIENTE',
    });
  } catch (e) {
    next(e);
  }
}

export async function mios(req, res, next) {
  try {
    res.json(await servicio.listarDelUsuario(Number(req.usuario.id)));
  } catch (e) {
    next(e);
  }
}

export async function detalle(req, res, next) {
  try {
    const { id } = idPedidoSchema.parse(req.params);
    res.json(await servicio.verDetalle(id, req.usuario));
  } catch (e) {
    next(e);
  }
}

export async function cancelar(req, res, next) {
  try {
    const { id } = idPedidoSchema.parse(req.params);
    const pedido = await servicio.cancelar(id, req.usuario);
    res.json({
      id: pedido.id,
      numero: pedido.numero,
      estado: pedido.estado,
      mensaje: 'Cancelamos tu pedido y devolvimos los productos al stock.',
    });
  } catch (e) {
    next(e);
  }
}
