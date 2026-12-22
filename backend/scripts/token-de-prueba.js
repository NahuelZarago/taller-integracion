import 'dotenv/config';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';

/**
 * Herramienta de desarrollo, no forma parte de la API.
 *
 * El ingreso de un cliente es con Google o Instagram, que validan contra
 * el proveedor de verdad. Eso esta bien para produccion, pero deja sin
 * manera de probar los endpoints que piden sesion: no hay usuario y
 * contrasena que mandar.
 *
 * Este script firma un token para un usuario que ya existe en la base,
 * usando el mismo JWT_SECRET del .env. Sirve para probar con Postman o
 * con Invoke-RestMethod, y para la demostracion en clase sin depender de
 * que ande internet o la cuenta de Meta.
 *
 * No agrega ningun agujero: para correrlo hay que tener el .env, y quien
 * tiene el .env ya es dueno del servidor.
 *
 *   node scripts/token-de-prueba.js
 *   node scripts/token-de-prueba.js admin@petmarketclub.com.ar
 */

const email = process.argv[2] || 'cliente.prueba@petmarketclub.com.ar';
const prisma = new PrismaClient();

try {
  const usuario = await prisma.usuario.findUnique({ where: { email } });

  if (!usuario) {
    console.error(`No existe ningun usuario con el email ${email}.`);
    console.error('Corre primero: npm run db:seed');
    process.exit(1);
  }

  const token = jwt.sign(
    { sub: usuario.id, rol: usuario.rol },
    process.env.JWT_SECRET,
    { expiresIn: '8h' }
  );

  console.log(`\nUsuario : ${usuario.email} (id ${usuario.id}, ${usuario.rol})`);
  console.log(`\nToken   :\n${token}\n`);
} finally {
  await prisma.$disconnect();
}
