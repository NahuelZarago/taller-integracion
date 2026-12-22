import { Router } from 'express';
import {
  listar,
  crear,
  actualizar,
  eliminar,
} from '../controllers/direccion.controller.js';
import { autenticar, requerirRol } from '../middlewares/auth.middleware.js';

const router = Router();

router.use(autenticar, requerirRol('CLIENTE'));

router.get('/', listar);
router.post('/', crear);
router.put('/:id', actualizar);
router.delete('/:id', eliminar);

export default router;