import { z } from 'zod';

export const loginSocialSchema = z.object({
  proveedor: z.enum(['GOOGLE', 'FACEBOOK', 'INSTAGRAM'], {
    errorMap: () => ({ message: 'El proveedor debe ser GOOGLE, FACEBOOK o INSTAGRAM.' }),
  }),
  token: z.string().min(10, 'El token de autenticación es obligatorio.'),
});

export const loginAdminSchema = z.object({
  codigo: z.string().min(1, 'El código de administración es obligatorio.'),
});