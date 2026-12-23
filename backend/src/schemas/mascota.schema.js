import { z } from 'zod';

const ESPECIES = ['PERRO', 'GATO', 'PEZ'];
const EDADES = ['CACHORRO', 'ADULTO', 'SENIOR'];
const TAMANIOS = ['PEQUENIO', 'MEDIANO', 'GRANDE', 'GIGANTE'];

export const crearMascotaSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(1, 'El nombre de la mascota es obligatorio')
    .max(60, 'El nombre no puede superar los 60 caracteres'),
  especie: z.enum(ESPECIES, {
    errorMap: () => ({ message: 'La especie debe ser PERRO, GATO o PEZ.' }),
  }),
  edad: z.enum(EDADES).optional().nullable(),
  tamanio: z.enum(TAMANIOS).optional().nullable(),
  condicion: z.string().trim().max(60).optional().nullable(),
});

export const actualizarMascotaSchema = crearMascotaSchema.partial();