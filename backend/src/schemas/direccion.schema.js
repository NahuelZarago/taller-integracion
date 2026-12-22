import { z } from 'zod';

export const crearDireccionSchema = z.object({
  etiqueta: z.string().trim().min(1, 'La etiqueta es obligatoria (ej. Casa, Trabajo)').max(40),
  calle: z.string().trim().min(1, 'La calle es obligatoria').max(120),
  numero: z.string().trim().min(1, 'El número es obligatorio').max(20),
  pisoDepto: z.string().trim().max(30).optional().nullable(),
  ciudad: z.string().trim().min(1, 'La ciudad es obligatoria').max(80),
  provincia: z.string().trim().min(1, 'La provincia es obligatoria').max(80),
  codigoPostal: z.string().trim().min(1, 'El código postal es obligatorio').max(12),
  referencia: z.string().trim().max(160).optional().nullable(),
  predeterminada: z.boolean().optional(),
});

export const actualizarDireccionSchema = crearDireccionSchema.partial();