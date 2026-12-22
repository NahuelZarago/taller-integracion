import {
  crearDireccionSchema,
  actualizarDireccionSchema,
} from '../schemas/direccion.schema.js';
import * as direccionService from '../services/direccion.service.js';

export async function listar(req, res, next) {
  try {
    const direcciones = await direccionService.listarDirecciones(req.usuario.id);
    res.json({ direcciones });
  } catch (err) {
    next(err);
  }
}

export async function crear(req, res, next) {
  try {
    const datos = crearDireccionSchema.parse(req.body);
    const direccion = await direccionService.crearDireccion(req.usuario.id, datos);
    res.status(201).json({ direccion });
  } catch (err) {
    next(err);
  }
}

export async function actualizar(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: 'ID de dirección inválido.' });
    }
    const datos = actualizarDireccionSchema.parse(req.body);
    const direccion = await direccionService.actualizarDireccion(req.usuario.id, id, datos);
    res.json({ direccion });
  } catch (err) {
    next(err);
  }
}

export async function eliminar(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: 'ID de dirección inválido.' });
    }
    await direccionService.eliminarDireccion(req.usuario.id, id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}