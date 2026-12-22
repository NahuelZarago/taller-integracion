import { Router } from 'express';
import { loginSocial, loginAdmin, obtenerSesionActual } from '../controllers/auth.controller.js';
import { autenticar } from '../middlewares/auth.middleware.js';

const router = Router();

router.post('/social', loginSocial);
router.post('/admin', loginAdmin);
router.get('/me', autenticar, obtenerSesionActual);

export default router;