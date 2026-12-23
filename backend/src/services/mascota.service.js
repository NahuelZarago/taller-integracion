import { prisma } from '../lib/prisma.js';

function crearErrorHttp(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

export async function listarMascotas(usuarioId) {
  return prisma.mascota.findMany({
    where: { usuarioId },
    orderBy: [{ creadaEn: 'asc' }, { id: 'asc' }],
  });
}

export async function crearMascota(usuarioId, datos) {
  return prisma.mascota.create({
    data: {
      ...datos,
      edad: datos.edad || null,
      tamanio: datos.tamanio || null,
      condicion: datos.condicion || null,
      usuarioId,
    },
  });
}

export async function actualizarMascota(usuarioId, mascotaId, datos) {
  const existente = await prisma.mascota.findFirst({
    where: { id: mascotaId, usuarioId },
  });

  if (!existente) {
    throw crearErrorHttp(404, 'Mascota no encontrada.');
  }

  return prisma.mascota.update({
    where: { id: mascotaId },
    data: {
      ...datos,
      ...(datos.edad !== undefined ? { edad: datos.edad || null } : {}),
      ...(datos.tamanio !== undefined ? { tamanio: datos.tamanio || null } : {}),
      ...(datos.condicion !== undefined ? { condicion: datos.condicion || null } : {}),
    },
  });
}

export async function eliminarMascota(usuarioId, mascotaId) {
  const existente = await prisma.mascota.findFirst({
    where: { id: mascotaId, usuarioId },
  });

  if (!existente) {
    throw crearErrorHttp(404, 'Mascota no encontrada.');
  }

  await prisma.mascota.delete({
    where: { id: mascotaId },
  });
}