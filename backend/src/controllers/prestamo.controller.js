import * as prestamoService from '../services/prestamo.service.js';
import { filtrosPrestamoSchema } from '../validators/prestamo.validator.js';
import AppError from '../utils/AppError.js';

const leerFiltros = (query) => {
  const filtros = filtrosPrestamoSchema.safeParse(query);
  if (!filtros.success) throw new AppError(400, filtros.error.issues[0].message);
  return filtros.data;
};

export const listar = async (req, res) => {
  res.json(await prestamoService.listar(leerFiltros(req.query)));
};

export const exportar = async (req, res) => {
  const csv = await prestamoService.exportar(leerFiltros(req.query));
  res.attachment('prestamos.csv').send(csv);
};

// El alumno sale del token, nunca de la petición: así no puede ver los de otros
export const misPrestamos = async (req, res) => {
  res.json(await prestamoService.delAlumno(req.usuario.id));
};

export const prestar = async (req, res) => {
  res.status(201).json(await prestamoService.prestar(req.body));
};

export const devolver = async (req, res) => {
  res.json(await prestamoService.devolver(req.params.id));
};