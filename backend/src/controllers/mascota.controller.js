import {
  crearMascotaSchema,
  actualizarMascotaSchema,
} from '../schemas/mascota.schema.js';
import * as mascotaService from '../services/mascota.service.js';

export async function listar(req, res, next) {
  try {
    const mascotas = await mascotaService.listarMascotas(req.usuario.id);
    res.json({ mascotas });
  } catch (err) {
    next(err);
  }
}

export async function crear(req, res, next) {
  try {
    const datos = crearMascotaSchema.parse(req.body);
    const mascota = await mascotaService.crearMascota(req.usuario.id, datos);
    res.status(201).json({ mascota });
  } catch (err) {
    next(err);
  }
}

export async function actualizar(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: 'ID de mascota inválido.' });
    }
    const datos = actualizarMascotaSchema.parse(req.body);
    const mascota = await mascotaService.actualizarMascota(req.usuario.id, id, datos);
    res.json({ mascota });
  } catch (err) {
    next(err);
  }
}

export async function eliminar(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: 'ID de mascota inválido.' });
    }
    await mascotaService.eliminarMascota(req.usuario.id, id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}