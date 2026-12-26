import { ConnectionError } from 'sequelize';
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
  // La base de datos no está disponible
  if (error instanceof ConnectionError) {
    console.error(error);
    return res
      .status(503)
      .json({ error: 'El servicio no está disponible en este momento. Inténtalo en unos minutos.' });
  }
  const status = error.status || 500;
  if (status >= 500) console.error(error);
  // Los AppError traen un mensaje pensado para el usuario; un fallo inesperado no se expone
  const mensaje =
    status >= 500 && !(error instanceof AppError)
      ? 'Algo salió mal. Inténtalo de nuevo más tarde.'
      : error.type === 'entity.parse.failed'
        ? 'JSON no válido'
        : error.message;
  res.status(status).json({ error: mensaje });
};