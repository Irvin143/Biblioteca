import { Router } from 'express';
import * as controller from '../controllers/categoria.controller.js';
import { autenticar, permitir } from '../middlewares/auth.js';
import validar from '../middlewares/validar.js';
import { categoriaSchema } from '../validators/categoria.validator.js';

const router = Router();
const soloBibliotecario = [autenticar, permitir('bibliotecario')];

// El alumno la necesita para filtrar el catálogo
router.get('/categorias', autenticar, controller.listar);

router.post('/categorias', soloBibliotecario, validar(categoriaSchema), controller.crear);
router.put('/categorias/:id', soloBibliotecario, validar(categoriaSchema), controller.actualizar);
router.delete('/categorias/:id', soloBibliotecario, controller.eliminar);

export default router;
