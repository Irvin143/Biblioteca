import { Router } from 'express';
import * as controller from '../controllers/prestamo.controller.js';
import { autenticar, permitir } from '../middlewares/auth.js';
import validar from '../middlewares/validar.js';
import { prestamoSchema } from '../validators/prestamo.validator.js';

const router = Router();
const soloBibliotecario = [autenticar, permitir('bibliotecario')];

router.get('/prestamos', soloBibliotecario, controller.listar);
router.post('/prestamos', soloBibliotecario, validar(prestamoSchema), controller.prestar);
router.post('/prestamos/:id/devolucion', soloBibliotecario, controller.devolver);
router.get('/alumnos', soloBibliotecario, controller.alumnos);
router.get('/mis-prestamos', autenticar, permitir('alumno'), controller.misPrestamos);

export default router;