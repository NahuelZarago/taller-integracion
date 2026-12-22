import { z } from 'zod';

// Lo unico que manda el cliente al confirmar es a cual de sus
// direcciones quiere el envio. El resto sale del carrito y de los
// precios vigentes: el navegador no decide cuanto se cobra.
//
// notaInterna del pedido no se completa aca a proposito: ese campo es
// del administrador, no del cliente.
export const confirmarPedidoSchema = z.object({
  direccionId: z.coerce
    .number()
    .int()
    .positive('Eleg\u00ed una direccion de envio.'),
});

export const idPedidoSchema = z.object({
  id: z.coerce.number().int().positive('El pedido no existe.'),
});
