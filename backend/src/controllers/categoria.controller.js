import * as categoriaService from '../services/categoria.service.js';

export const listar = async (req, res) => {
  res.json(await categoriaService.listar());
};

export const crear = async (req, res) => {
  res.status(201).json(await categoriaService.crear(req.body));
};

export const actualizar = async (req, res) => {
  res.json(await categoriaService.actualizar(req.params.id, req.body));
};

export const eliminar = async (req, res) => {
  await categoriaService.eliminar(req.params.id);
  res.status(204).end();
};
