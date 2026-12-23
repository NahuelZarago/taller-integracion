import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Datos de prueba para poder ver algo en pantalla mientras
// no esta cargado el catalogo real de Camila y Gonzalo.

async function main() {
  const admin = await prisma.usuario.upsert({
    where: { email: 'camila@petmarketclub.com.ar' },
    update: {},
    create: {
      email: 'camila@petmarketclub.com.ar',
      nombre: 'Camila',
      apellido: 'Perez',
      telefono: '3434000000',
      rol: 'ADMINISTRADOR',
    },
  });

  const categorias = {};
  for (const [i, nombre] of ['Alimentos', 'Higiene', 'Accesorios', 'Suplementos'].entries()) {
    categorias[nombre] = await prisma.categoria.upsert({
      where: { nombre },
      update: {},
      create: { nombre, orden: i },
    });
  }

  const etiquetasBase = [
    { nombre: 'Perro', tipo: 'ESPECIE', excluyente: true },
    { nombre: 'Gato', tipo: 'ESPECIE', excluyente: true },
    { nombre: 'Pez', tipo: 'ESPECIE', excluyente: true },
    { nombre: 'Cachorro', tipo: 'EDAD', excluyente: true },
    { nombre: 'Adulto', tipo: 'EDAD', excluyente: true },
    { nombre: 'Senior', tipo: 'EDAD', excluyente: true },
    { nombre: 'Raza grande', tipo: 'TAMANIO', excluyente: false },
    { nombre: 'Piel sensible', tipo: 'CONDICION', excluyente: false },
  ];

  const etiquetas = {};
  for (const e of etiquetasBase) {
    etiquetas[e.nombre] = await prisma.etiqueta.upsert({
      where: { nombre_tipo: { nombre: e.nombre, tipo: e.tipo } },
      update: {},
      create: e,
    });
  }

  const productos = [
    {
      nombre: 'Balanceado premium adulto 15 kg',
      descripcion: 'Alimento seco para perros adultos de raza grande.',
      precio: 42000,
      categoria: 'Alimentos',
      etiquetas: ['Perro', 'Adulto', 'Raza grande'],
      entrada: 46,
    },
    {
      nombre: 'Arena sanitaria 10 kg',
      descripcion: 'Arena aglutinante con control de olor.',
      precio: 9400,
      categoria: 'Higiene',
      etiquetas: ['Gato', 'Adulto'],
      entrada: 20,
    },
    {
      nombre: 'Latitas de pollo x6',
      descripcion: 'Alimento humedo para cachorros.',
      precio: 14200,
      categoria: 'Alimentos',
      etiquetas: ['Perro', 'Cachorro'],
      entrada: 0, // queda sin stock, para probar el estado SIN_STOCK
    },
    {
      nombre: 'Shampoo hipoalergenico 250 ml',
      descripcion: 'Para pieles sensibles, sin perfume.',
      precio: 12000,
      categoria: 'Higiene',
      etiquetas: ['Perro', 'Piel sensible'],
      entrada: 4, // queda por debajo del minimo, para probar STOCK_BAJO
    },
  ];

  for (const p of productos) {
    const creado = await prisma.producto.create({
      data: {
        nombre: p.nombre,
        descripcion: p.descripcion,
        precio: p.precio,
        categoriaId: categorias[p.categoria].id,
        etiquetas: {
          create: p.etiquetas.map((n) => ({ etiquetaId: etiquetas[n].id })),
        },
      },
    });

    // El stock se carga con un movimiento, nunca escribiendo un numero.
    if (p.entrada > 0) {
      await prisma.movimientoStock.create({
        data: {
          tipo: 'ENTRADA_PROVEEDOR',
          cantidad: p.entrada,
          justificacion: 'Carga inicial de prueba',
          productoId: creado.id,
          usuarioId: admin.id,
        },
      });
    }
  }

  // ------------------------------------------------- Sprint 3 (HU-01)
  // Datos de las entidades nuevas, para poder probar carrito, cupones
  // e inventario sin cargar nada a mano.

  const cliente = await prisma.usuario.upsert({
    where: { email: 'cliente.prueba@petmarketclub.com.ar' },
    update: {},
    create: {
      email: 'cliente.prueba@petmarketclub.com.ar',
      nombre: 'Lucia',
      apellido: 'Gomez',
      telefono: '3442111222',
      rol: 'CLIENTE',
    },
  });

  const yaTieneDireccion = await prisma.direccion.findFirst({
    where: { usuarioId: cliente.id },
  });
  if (!yaTieneDireccion) {
    await prisma.direccion.createMany({
      data: [
        {
          usuarioId: cliente.id,
          etiqueta: 'Casa',
          calle: 'Galarza',
          numero: '1255',
          ciudad: 'Concepcion del Uruguay',
          provincia: 'Entre Rios',
          codigoPostal: '3260',
          predeterminada: true,
        },
        {
          usuarioId: cliente.id,
          etiqueta: 'Trabajo',
          calle: '9 de Julio',
          numero: '430',
          pisoDepto: 'Piso 2',
          ciudad: 'Concepcion del Uruguay',
          provincia: 'Entre Rios',
          codigoPostal: '3260',
        },
      ],
    });
  }

  const yaTieneMascota = await prisma.mascota.findFirst({ where: { usuarioId: cliente.id } });
  if (!yaTieneMascota) {
    await prisma.mascota.createMany({
      data: [
        { usuarioId: cliente.id, nombre: 'Rocco', especie: 'PERRO', edad: 'ADULTO', tamanio: 'GRANDE' },
        { usuarioId: cliente.id, nombre: 'Mia', especie: 'GATO', edad: 'CACHORRO', tamanio: 'PEQUENIO' },
      ],
    });
  }

  await prisma.proveedor.upsert({
    where: { nombre: 'Distribuidora Del Litoral' },
    update: {},
    create: {
      nombre: 'Distribuidora Del Litoral',
      cuit: '30-71234567-9',
      telefono: '3442556677',
      email: 'ventas@dellitoral.com.ar',
    },
  });

  await prisma.cupon.upsert({
    where: { codigo: 'PRIMERACOMPRA' },
    update: {},
    create: {
      codigo: 'PRIMERACOMPRA',
      porcentaje: 10,
      alcance: 'CARRITO',
      limiteTotal: 100,
      limitePorCliente: 1,
    },
  });

  const hayPromo = await prisma.promocion.findFirst({ where: { nombre: 'Promo Primavera Perros' } });
  if (!hayPromo) {
    const hoy = new Date();
    const enUnMes = new Date(hoy.getTime() + 30 * 24 * 60 * 60 * 1000);
    await prisma.promocion.create({
      data: {
        nombre: 'Promo Primavera Perros',
        porcentaje: 15,
        alcance: 'CATEGORIA',
        referencia: String(categorias['Alimentos'].id),
        desde: hoy,
        hasta: enUnMes,
      },
    });
  }

  console.log('Datos de prueba cargados.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
