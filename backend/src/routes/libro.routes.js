import { Router } from 'express';
import * as controller from '../controllers/libro.controller.js';
import { autenticar, permitir } from '../middlewares/auth.js';
import validar from '../middlewares/validar.js';
import { estadoSchema, libroSchema } from '../validators/libro.validator.js';

const router = Router();
const soloBibliotecario = [autenticar, permitir('bibliotecario')];

// Alumno y bibliotecario
router.get('/libros', autenticar, controller.listar);
router.get('/libros/:id', autenticar, controller.obtener);

// Solo bibliotecario
router.put('/libros/:id', soloBibliotecario, validar(libroSchema), controller.actualizar);
router.post('/libros/:id/ejemplares', soloBibliotecario, controller.agregarEjemplar);
router.patch('/ejemplares/:id', soloBibliotecario, validar(estadoSchema), controller.cambiarEstado);

export default router;