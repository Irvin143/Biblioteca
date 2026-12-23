import * as openLibrary from '../services/openlibrary.service.js';
import { registrar as registrarLibro } from '../services/libro.service.js';
import { busquedaSchema } from '../validators/openlibrary.validator.js';
import AppError from '../utils/AppError.js';

export const buscar = async (req, res) => {
  const datos = busquedaSchema.safeParse(req.query);
  if (!datos.success) throw new AppError(400, datos.error.issues[0].message);
  res.json(await openLibrary.buscar(datos.data.q));
};

export const registrar = async (req, res) => {
  res.status(201).json(await registrarLibro(req.body));
};

export const portada = async (req, res) => {
  const { coverId } = req.params;
  if (!/^\d{1,12}$/.test(coverId)) throw new AppError(404, 'Portada no disponible');
  const imagen = await openLibrary.obtenerPortada(coverId);
  res.set({
    'Cache-Control': 'public, max-age=604800',
    'Cross-Origin-Resource-Policy': 'cross-origin',
  });
  res.type('jpg').send(imagen);
};