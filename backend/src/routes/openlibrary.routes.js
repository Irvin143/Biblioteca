import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import * as controller from '../controllers/openlibrary.controller.js';
import { autenticar, permitir } from '../middlewares/auth.js';
import validar from '../middlewares/validar.js';
import { registroSchema } from '../validators/openlibrary.validator.js';

const router = Router();
const soloBibliotecario = [autenticar, permitir('bibliotecario')];

router.get('/openlibrary/buscar', soloBibliotecario, controller.buscar);
router.post('/libros', soloBibliotecario, validar(registroSchema), controller.registrar);

router.get('/portadas/:coverId', rateLimit({ windowMs: 60_000, limit: 200 }), controller.portada);

export default router;