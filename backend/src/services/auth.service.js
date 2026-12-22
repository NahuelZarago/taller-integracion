import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma.js';

function crearErrorHttp(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

function generarJwt(payload) {
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

async function verificarTokenSocial(proveedor, token) {
  if (proveedor === 'GOOGLE') {
    const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      throw crearErrorHttp(401, 'No pudimos validar tu sesión con Google.');
    }
    const payload = await res.json();
    return {
      idRedSocial: `google:${payload.sub}`,
      email: payload.email,
      nombre: payload.given_name || '',
      apellido: payload.family_name || '',
    };
  }

  if (proveedor === 'FACEBOOK') {
    const res = await fetch(
      `https://graph.facebook.com/me?fields=id,first_name,last_name,email&access_token=${encodeURIComponent(token)}`
    );
    if (!res.ok) {
      throw crearErrorHttp(401, 'No pudimos validar tu sesión con Facebook.');
    }
    const data = await res.json();
    return {
      idRedSocial: `facebook:${data.id}`,
      email: data.email || `${data.id}@facebook.local`,
      nombre: data.first_name || '',
      apellido: data.last_name || '',
    };
  }

  if (proveedor === 'INSTAGRAM') {
    const res = await fetch(
      `https://graph.instagram.com/me?fields=id,username&access_token=${encodeURIComponent(token)}`
    );
    if (!res.ok) {
      throw crearErrorHttp(401, 'No pudimos validar tu sesión con Instagram.');
    }
    const data = await res.json();
    return {
      idRedSocial: `instagram:${data.id}`,
      email: `${data.username || data.id}@instagram.local`,
      nombre: '',
      apellido: '',
    };
  }

  throw crearErrorHttp(400, 'Proveedor social no soportado.');
}

export async function autenticarConRedSocial({ proveedor, token }) {
  const perfilSocial = await verificarTokenSocial(proveedor, token);

  let usuario = await prisma.usuario.findFirst({
    where: {
      OR: [
        { idRedSocial: perfilSocial.idRedSocial },
        { email: perfilSocial.email },
      ],
    },
  });

  if (!usuario) {
    usuario = await prisma.usuario.create({
      data: {
        email: perfilSocial.email,
        idRedSocial: perfilSocial.idRedSocial,
        rol: 'CLIENTE',
        nombre: perfilSocial.nombre,
        apellido: perfilSocial.apellido,
        telefono: null,
      },
    });
  } else {
    if (!usuario.activo) {
      throw crearErrorHttp(403, 'Tu cuenta se encuentra desactivada.');
    }
    if (!usuario.idRedSocial) {
      usuario = await prisma.usuario.update({
        where: { id: usuario.id },
        data: { idRedSocial: perfilSocial.idRedSocial },
      });
    }
  }

  const requiereCompletarPerfil =
    !usuario.nombre?.trim() ||
    !usuario.apellido?.trim() ||
    !usuario.telefono?.trim();

  const jwtToken = generarJwt({
    sub: usuario.id,
    rol: usuario.rol,
  });

  return {
    token: jwtToken,
    requiereCompletarPerfil,
    usuario: {
      id: usuario.id,
      email: usuario.email,
      rol: usuario.rol,
      nombre: usuario.nombre,
      apellido: usuario.apellido,
      telefono: usuario.telefono,
    },
  };
}

export async function autenticarAdminConCodigo({ codigo }) {
  const codigoValido = process.env.ADMIN_ACCESS_CODE;

  if (!codigoValido || codigo !== codigoValido) {
    throw crearErrorHttp(401, 'El código de administración no es válido.');
  }

  let admin = await prisma.usuario.findFirst({
    where: { rol: 'ADMINISTRADOR', activo: true },
  });

  if (!admin) {
    admin = await prisma.usuario.upsert({
      where: { email: 'admin@petmarket.local' },
      update: { rol: 'ADMINISTRADOR', activo: true },
      create: {
        email: 'admin@petmarket.local',
        rol: 'ADMINISTRADOR',
        nombre: 'Admin',
        apellido: 'PetMarket',
        activo: true,
      },
    });
  }

  const jwtToken = generarJwt({
    sub: admin.id,
    rol: 'ADMINISTRADOR',
  });

  return {
    token: jwtToken,
    usuario: {
      id: admin.id,
      email: admin.email,
      rol: admin.rol,
      nombre: admin.nombre,
      apellido: admin.apellido,
    },
  };
}
  export async function obtenerUsuarioPorId(usuarioId) {
  const usuario = await prisma.usuario.findUnique({
    where: { id: usuarioId },
    select: {
      id: true,
      email: true,
      rol: true,
      nombre: true,
      apellido: true,
      telefono: true,
      activo: true,
    },
  });

  if (!usuario || !usuario.activo) {
    throw crearErrorHttp(401, 'Tu sesión ya no es válida. Volvé a ingresar.');
  }

  const requiereCompletarPerfil =
    usuario.rol === 'CLIENTE' &&
    (!usuario.nombre?.trim() ||
      !usuario.apellido?.trim() ||
      !usuario.telefono?.trim());

  const { activo, ...datosPublicos } = usuario;

  return {
    usuario: datosPublicos,
    requiereCompletarPerfil,
  };
}