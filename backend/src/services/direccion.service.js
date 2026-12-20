import { prisma } from '../lib/prisma.js';

function crearErrorHttp(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

export async function listarDirecciones(usuarioId) {
  return prisma.direccion.findMany({
    where: { usuarioId },
    orderBy: [{ predeterminada: 'desc' }, { id: 'asc' }],
  });
}

export async function crearDireccion(usuarioId, datos) {
  return prisma.$transaction(async (tx) => {
    const cantidadExistente = await tx.direccion.count({
      where: { usuarioId },
    });

    // Si es la primera dirección o el usuario la marcó como predeterminada
    const esPredeterminada = datos.predeterminada || cantidadExistente === 0;

    if (esPredeterminada) {
      await tx.direccion.updateMany({
        where: { usuarioId, predeterminada: true },
        data: { predeterminada: false },
      });
    }

    return tx.direccion.create({
      data: {
        ...datos,
        pisoDepto: datos.pisoDepto || null,
        referencia: datos.referencia || null,
        predeterminada: esPredeterminada,
        usuarioId,
      },
    });
  });
}

export async function actualizarDireccion(usuarioId, direccionId, datos) {
  const existente = await prisma.direccion.findFirst({
    where: { id: direccionId, usuarioId },
  });

  if (!existente) {
    throw crearErrorHttp(404, 'Dirección no encontrada.');
  }

  return prisma.$transaction(async (tx) => {
    if (datos.predeterminada) {
      await tx.direccion.updateMany({
        where: { usuarioId, predeterminada: true },
        data: { predeterminada: false },
      });
    }

    return tx.direccion.update({
      where: { id: direccionId },
      data: {
        ...datos,
        ...(datos.pisoDepto !== undefined ? { pisoDepto: datos.pisoDepto || null } : {}),
        ...(datos.referencia !== undefined ? { referencia: datos.referencia || null } : {}),
      },
    });
  });
}

export async function eliminarDireccion(usuarioId, direccionId) {
  const existente = await prisma.direccion.findFirst({
    where: { id: direccionId, usuarioId },
  });

  if (!existente) {
    throw crearErrorHttp(404, 'Dirección no encontrada.');
  }

  await prisma.direccion.delete({
    where: { id: direccionId },
  });

  // Si borró la predeterminada, ponemos otra si es que hay
  if (existente.predeterminada) {
    const otra = await prisma.direccion.findFirst({
      where: { usuarioId },
      orderBy: { id: 'asc' },
    });
    if (otra) {
      await prisma.direccion.update({
        where: { id: otra.id },
        data: { predeterminada: true },
      });
    }
  }
}