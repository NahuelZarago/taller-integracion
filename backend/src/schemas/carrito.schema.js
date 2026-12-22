import { z } from 'zod';

// El carrito del visitante se identifica con un token que guarda
// el navegador. El del usuario, con su sesion.
export const tokenVisitanteSchema = z
  .string()
  .min(8, 'El identificador del carrito no es valido.')
  .max(64, 'El identificador del carrito no es valido.');

export const agregarItemSchema = z.object({
  productoId: z.coerce.number().int().positive('Falta indicar el producto.'),
  cantidad: z.coerce
    .number()
    .int('La cantidad tiene que ser un numero entero.')
    .positive('La cantidad tiene que ser mayor que cero.')
    .max(99, 'No se pueden agregar mas de 99 unidades del mismo producto.')
    .default(1),
});

export const cambiarCantidadSchema = z.object({
  cantidad: z.coerce
    .number()
    .int('La cantidad tiene que ser un numero entero.')
    .positive('La cantidad tiene que ser mayor que cero. Para sacarlo, usa quitar.')
    .max(99, 'No se pueden agregar mas de 99 unidades del mismo producto.'),
});
