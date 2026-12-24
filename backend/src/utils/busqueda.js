import { Op, col, fn, where } from 'sequelize';

// Condición "la columna contiene el texto", sin importar mayúsculas ni acentos
export const contiene = (columna, texto) => {
  const patron = `%${texto.replace(/[\\%_]/g, '\\$&')}%`; // % y _ se buscan como texto normal
  return where(fn('unaccent', col(columna)), { [Op.iLike]: fn('unaccent', patron) });
};
