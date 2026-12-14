import * as servicio from '../services/carrito.service.js';
import {
  agregarItemSchema,
  cambiarCantidadSchema,
  tokenVisitanteSchema,
} from '../schemas/carrito.schema.js';

// Quien pregunta: un usuario con sesion, o un visitante con su token.
// El token viaja en un encabezado para no ensuciar cada URL.
function quien(req) {
  const usuarioId = req.usuario ? Number(req.usuario.id) : undefined;
  const token = req.get('x-carrito-token') || undefined;
  return {
    usuarioId,
    tokenVisitante: usuarioId ? undefined : token,
  };
}

async function responder(res, carrito) {
  res.json(await servicio.resumen(carrito));
}

export async function ver(req, res, next) {
  try {
    const carrito = await servicio.obtenerOCrear(quien(req));
    await responder(res, carrito);
  } catch (e) {
    next(e);
  }
}

export async function agregar(req, res, next) {
  try {
    const datos = agregarItemSchema.parse(req.body);
    const carrito = await servicio.obtenerOCrear(quien(req));
    const actualizado = await servicio.agregarItem(carrito, datos);
    res.status(201);
    await responder(res, actualizado);
  } catch (e) {
    next(e);
  }
}

export async function cambiar(req, res, next) {
  try {
    const { cantidad } = cambiarCantidadSchema.parse(req.body);
    const carrito = await servicio.obtenerOCrear(quien(req));
    const actualizado = await servicio.cambiarCantidad(
      carrito,
      Number(req.params.productoId),
      cantidad
    );
    await responder(res, actualizado);
  } catch (e) {
    next(e);
  }
}

export async function quitar(req, res, next) {
  try {
    const carrito = await servicio.obtenerOCrear(quien(req));
    const actualizado = await servicio.quitarItem(carrito, Number(req.params.productoId));
    await responder(res, actualizado);
  } catch (e) {
    next(e);
  }
}

export async function vaciar(req, res, next) {
  try {
    const carrito = await servicio.obtenerOCrear(quien(req));
    const actualizado = await servicio.vaciar(carrito);
    await responder(res, actualizado);
  } catch (e) {
    next(e);
  }
}

// RF-21: lo llama el frontend justo despues de iniciar sesion,
// con el token que tenia guardado el navegador.
export async function fusionar(req, res, next) {
  try {
    const token = tokenVisitanteSchema.parse(req.body.tokenVisitante);
    const carrito = await servicio.fusionar(token, Number(req.usuario.id));
    await responder(res, carrito);
  } catch (e) {
    next(e);
  }
}
