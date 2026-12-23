import AppError from '../utils/AppError.js';

export const noEncontrado = () => {
  throw new AppError(404, 'Ruta no encontrada');
};

// Express identifica el manejador de errores por sus cuatro parámetros
// eslint-disable-next-line no-unused-vars
export const manejarErrores = (error, req, res, next) => {
  // Dos registros simultáneos del mismo dato
  if (error.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({ error: 'Ese registro ya existe' });
  }
  const status = error.status || 500;
  if (status >= 500) console.error(error);
  const mensaje =
    status >= 500
      ? 'Error interno del servidor'
      : error.type === 'entity.parse.failed'
        ? 'JSON no válido'
        : error.message;
  res.status(status).json({ error: mensaje });
};