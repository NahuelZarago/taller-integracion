import { Router } from 'express';
import * as ctrl from '../controllers/carrito.controller.js';
import { autenticar, autenticarOpcional } from '../middlewares/auth.middleware.js';

const router = Router();

// El carrito funciona con sesion y sin ella: el visitante puede armarlo
// y recien se le pide ingresar al momento de comprar (RF-01 y RF-02).
//
// Por eso va autenticarOpcional y no autenticar: mira el token si viene
// y sigue de largo si no. Sin esto, req.usuario nunca se completaba en
// estas rutas y un cliente con sesion iniciada quedaba tratado como
// visitante, sin poder usar su propio carrito.
router.use(autenticarOpcional);

router.get('/', ctrl.ver);
router.post('/items', ctrl.agregar);
router.patch('/items/:productoId', ctrl.cambiar);
router.delete('/items/:productoId', ctrl.quitar);
router.delete('/', ctrl.vaciar);

// Esta si exige sesion: traslada el carrito del visitante a la cuenta
// recien iniciada, asi que sin cuenta no tiene sentido.
router.post('/fusionar', autenticar, ctrl.fusionar);

export default router;
