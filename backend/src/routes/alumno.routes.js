import { Router } from 'express';
import * as controller from '../controllers/alumno.controller.js';
import { autenticar, permitir } from '../middlewares/auth.js';
import validar from '../middlewares/validar.js';
import { edicionAlumnoSchema, nuevoAlumnoSchema } from '../validators/alumno.validator.js';

const router = Router();
const soloBibliotecario = [autenticar, permitir('bibliotecario')];

router.get('/alumnos', soloBibliotecario, controller.listar);
router.post('/alumnos', soloBibliotecario, validar(nuevoAlumnoSchema), controller.crear);
router.put('/alumnos/:id', soloBibliotecario, validar(edicionAlumnoSchema), controller.actualizar);

export default router;