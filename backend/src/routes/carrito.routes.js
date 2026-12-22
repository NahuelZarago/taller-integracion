import { Router } from 'express';
import * as ctrl from '../controllers/carrito.controller.js';
import { autenticar } from '../middlewares/auth.middleware.js';

const router = Router();

// El carrito funciona con sesion y sin ella: el visitante puede armarlo
// y recien se le pide ingresar al momento de comprar (RF-01 y RF-02).
// Por eso estas rutas no llevan el middleware de autenticacion.
router.get('/', ctrl.ver);
router.post('/items', ctrl.agregar);
router.patch('/items/:productoId', ctrl.cambiar);
router.delete('/items/:productoId', ctrl.quitar);
router.delete('/', ctrl.vaciar);

// Esta si: traslada el carrito del visitante a la cuenta recien iniciada.
router.post('/fusionar', autenticar, ctrl.fusionar);

export default router;
