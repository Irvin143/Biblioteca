import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import * as controller from '../controllers/auth.controller.js';
import { autenticar } from '../middlewares/auth.js';
import validar from '../middlewares/validar.js';
import { loginSchema } from '../validators/auth.validator.js';

const router = Router();

// Frena intentos de adivinar contraseñas; los inicios correctos no cuentan
const limiteLogin = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  skipSuccessfulRequests: true,
  message: { error: 'Demasiados intentos. Espera unos minutos.' },
});

router.post('/login/:rol', limiteLogin, validar(loginSchema), controller.login);
router.post('/logout', autenticar, controller.logout);
router.get('/me', autenticar, controller.perfil);

export default router;
