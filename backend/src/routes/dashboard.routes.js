import { Router } from 'express';
import * as controller from '../controllers/dashboard.controller.js';
import { autenticar, permitir } from '../middlewares/auth.js';

const router = Router();

router.get('/dashboard', [autenticar, permitir('bibliotecario')], controller.resumen);

export default router;
