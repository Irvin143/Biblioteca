import * as libroService from '../services/libro.service.js';
import { filtrosSchema } from '../validators/libro.validator.js';
import AppError from '../utils/AppError.js';

export const listar = async (req, res) => {
  const filtros = filtrosSchema.safeParse(req.query);
  if (!filtros.success) throw new AppError(400, filtros.error.issues[0].message);
  res.json(await libroService.listar(filtros.data));
};

export const obtener = async (req, res) => {
  res.json(await libroService.obtener(req.params.id));
};

export const actualizar = async (req, res) => {
  res.json(await libroService.actualizar(req.params.id, req.body));
};

export const agregarEjemplar = async (req, res) => {
  res.status(201).json(await libroService.agregarEjemplar(req.params.id));
};

export const cambiarEstado = async (req, res) => {
  res.json(await libroService.cambiarEstado(req.params.id, req.body.estado));
};