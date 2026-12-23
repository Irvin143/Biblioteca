import * as prestamoService from '../services/prestamo.service.js';
import { filtrosPrestamoSchema } from '../validators/prestamo.validator.js';
import AppError from '../utils/AppError.js';

export const listar = async (req, res) => {
  const filtros = filtrosPrestamoSchema.safeParse(req.query);
  if (!filtros.success) throw new AppError(400, filtros.error.issues[0].message);
  res.json(await prestamoService.listar(filtros.data));
};

// El alumno sale del token, nunca de la petición: así no puede ver los de otros
export const misPrestamos = async (req, res) => {
  res.json(await prestamoService.delAlumno(req.usuario.id));
};

export const alumnos = async (req, res) => {
  res.json(await prestamoService.listarAlumnos());
};

export const prestar = async (req, res) => {
  res.status(201).json(await prestamoService.prestar(req.body));
};

export const devolver = async (req, res) => {
  res.json(await prestamoService.devolver(req.params.id));
};