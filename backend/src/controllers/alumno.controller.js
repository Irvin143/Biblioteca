import * as alumnoService from '../services/alumno.service.js';

export const listar = async (req, res) => {
  res.json(await alumnoService.listar());
};

export const crear = async (req, res) => {
  res.status(201).json(await alumnoService.crear(req.body));
};

export const actualizar = async (req, res) => {
  res.json(await alumnoService.actualizar(req.params.id, req.body));
};