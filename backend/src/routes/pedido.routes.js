import { Router } from 'express';
import * as ctrl from '../controllers/pedido.controller.js';
import { autenticar } from '../middlewares/auth.middleware.js';

const router = Router();

// Para comprar hay que estar identificado: el pedido necesita a quien
// facturarle y adonde enviarlo. El visitante no pierde su carrito al
// ingresar, porque se traslada solo (RF-21).
router.use(autenticar);

router.post('/', ctrl.confirmar);
router.get('/', ctrl.mios);
router.get('/:id', ctrl.detalle);
router.post('/:id/cancelar', ctrl.cancelar);

export default router;
