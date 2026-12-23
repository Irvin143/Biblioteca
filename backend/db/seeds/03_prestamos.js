import { fecha } from '../../src/utils/fechas.js';

// correo, olid, días desde el préstamo, días para la fecha límite, devuelto
const PRESTAMOS = [
  ['ana@escuela.edu', 'OL274505W', -2, 5, false], // activo
  ['luis@escuela.edu', 'OL10263W', -1, 6, false], // activo
  ['maria@escuela.edu', 'OL1731119W', -20, -13, false], // vencido
  ['diego@escuela.edu', 'OL66554W', -15, -8, true], // devuelto
];

export const seed = async (knex) => {
  if (await knex('prestamos').first('id')) return;

  for (const [email, olid, inicio, limite, devuelto] of PRESTAMOS) {
    const alumno = await knex('usuarios').where({ email }).first('id');
    const ejemplar = await knex('ejemplares')
      .join('libros', 'libros.id', 'ejemplares.libro_id')
      .where({ 'libros.olid': olid, 'ejemplares.estado': 'disponible' })
      .first('ejemplares.id');
    if (!alumno || !ejemplar) continue;

    await knex('prestamos').insert({
      alumno_id: alumno.id,
      ejemplar_id: ejemplar.id,
      fecha_prestamo: fecha(inicio),
      fecha_limite: fecha(limite),
      fecha_devolucion: devuelto ? fecha(limite - 1) : null,
      estado: devuelto ? 'devuelto' : 'activo',
    });
    if (!devuelto) await knex('ejemplares').where({ id: ejemplar.id }).update({ estado: 'prestado' });
  }
};