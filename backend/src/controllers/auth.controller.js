import * as authService from '../services/auth.service.js';

export const login = async (req, res, next) => {
  if (!['alumno', 'bibliotecario'].includes(req.params.rol)) return next();
  res.json(await authService.login(req.params.rol, req.body));
};

export const logout = async (req, res) => {
  await authService.logout(req.usuario);
  res.sendStatus(204);
};

export const perfil = (req, res) => {
  res.json(authService.datosPublicos(req.usuario));
};
