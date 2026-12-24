import sequelize from '../config/database.js';
import { Categoria } from '../models/index.js';
import AppError from '../utils/AppError.js';

// Incluye cuántos libros tiene cada una
export const listar = () =>
  Categoria.findAll({
    attributes: [
      'id',
      'nombre',
      [sequelize.literal('(SELECT COUNT(*)::int FROM libros WHERE libros.categoria_id = "Categoria".id)'), 'libros'],
    ],
    order: [['nombre', 'ASC']],
  });

async function buscar(id) {
  const categoria = /^\d{1,9}$/.test(id) ? await Categoria.findByPk(id) : null;
  if (!categoria) throw new AppError(404, 'Categoría no encontrada');
  return categoria;
}

export const crear = (datos) => Categoria.create(datos);

export async function actualizar(id, datos) {
  const categoria = await buscar(id);
  return categoria.update(datos);
}

export async function eliminar(id) {
  const categoria = await buscar(id);
  await categoria.destroy();
}
