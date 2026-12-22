import { loginSocialSchema, loginAdminSchema } from '../schemas/auth.schema.js';
import * as authService from '../services/auth.service.js';

export async function loginSocial(req, res, next) {
  try {
    const datos = loginSocialSchema.parse(req.body);
    const resultado = await authService.autenticarConRedSocial(datos);
    res.json(resultado);
  } catch (err) {
    next(err);
  }
}

export async function loginAdmin(req, res, next) {
  try {
    const datos = loginAdminSchema.parse(req.body);
    const resultado = await authService.autenticarAdminConCodigo(datos);
    res.json(resultado);
  } catch (err) {
    next(err);
  }
}

export async function obtenerSesionActual(req, res, next) {
  try {
    const resultado = await authService.obtenerUsuarioPorId(req.usuario.id);
    res.json(resultado);
  } catch (err) {
    next(err);
  }
}