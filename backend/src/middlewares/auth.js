import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import Usuario from '../models/usuario.model.js';
import AppError from '../utils/AppError.js';

async function autenticar(req, res, next) {
  const [tipo, token] = (req.headers.authorization || '').split(' ');
  if (tipo !== 'Bearer' || !token) throw new AppError(401, 'Inicia sesión para continuar');

  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
  } catch {
    throw new AppError(401, 'Tu sesión no es válida o ya venció');
  }

  const usuario = await Usuario.findByPk(payload.sub);
  if (!usuario || usuario.tokenVersion !== payload.ver) {
    throw new AppError(401, 'Tu sesión no es válida o ya venció');
  }

  req.usuario = usuario;
  next();
}

const permitir = (...roles) => (req, res, next) => {
  if (!roles.includes(req.usuario.rol)) {
    throw new AppError(403, 'No tienes permiso para esta acción');
  }
  next();
};

export { autenticar, permitir };
