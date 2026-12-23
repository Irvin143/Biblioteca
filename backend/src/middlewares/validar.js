import AppError from '../utils/AppError.js';

export default (esquema) => (req, res, next) => {
  const resultado = esquema.safeParse(req.body ?? {});
  if (!resultado.success) throw new AppError(400, resultado.error.issues[0].message);
  req.body = resultado.data;
  next();
};
