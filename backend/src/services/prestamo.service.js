import { Op } from 'sequelize';
import sequelize from '../config/database.js';
import { Ejemplar, Libro, Prestamo, Usuario } from '../models/index.js';
import AppError from '../utils/AppError.js';
import { aCsv } from '../utils/csv.js';
import { fecha } from '../utils/fechas.js';

const POR_PAGINA = 10;

const INCLUIR = [
  { model: Usuario, as: 'alumno', attributes: ['id', 'nombre'] },
  {
    model: Ejemplar,
    as: 'ejemplar',
    attributes: ['codigoInventario'],
    include: { model: Libro, as: 'libro', attributes: ['titulo'] },
  },
];

const presentar = (p) => ({
  id: p.id,
  alumno: p.alumno.nombre,
  libro: p.ejemplar.libro.titulo,
  codigo: p.ejemplar.codigoInventario,
  fechaPrestamo: p.fechaPrestamo,
  fechaLimite: p.fechaLimite,
  fechaDevolucion: p.fechaDevolucion,
  estado: p.estado === 'activo' && p.fechaLimite < fecha() ? 'vencido' : p.estado,
});

// "activo" = sin devolver y dentro de plazo
const condicion = {
  activo: () => ({ estado: 'activo', fechaLimite: { [Op.gte]: fecha() } }),
  vencido: () => ({ estado: 'activo', fechaLimite: { [Op.lt]: fecha() } }),
  devuelto: () => ({ estado: 'devuelto' }),
};

// Busca por nombre del alumno o título del libro
const coincide = (q) => {
  const texto = `%${q.replace(/[\\%_]/g, '\\$&')}%`; // % y _ se buscan como texto normal
  return {
    [Op.or]: [
      { '$alumno.nombre$': { [Op.iLike]: texto } },
      { '$ejemplar.libro.titulo$': { [Op.iLike]: texto } },
    ],
  };
};

// Los mismos filtros se usan en el listado y en la exportación
const filtrar = ({ estado, q }) => {
  const filtros = [];
  if (estado) filtros.push(condicion[estado]());
  if (q) filtros.push(coincide(q));
  return { [Op.and]: filtros };
};

export async function listar({ estado, q, pagina }) {
  const { rows, count } = await Prestamo.findAndCountAll({
    where: filtrar({ estado, q }),
    include: INCLUIR,
    order: [['fechaPrestamo', 'DESC'], ['id', 'DESC']],
    limit: POR_PAGINA,
    offset: (pagina - 1) * POR_PAGINA,
    subQuery: false, // permite filtrar por columnas de las tablas unidas
  });
  return { prestamos: rows.map(presentar), total: count, pagina, paginas: Math.ceil(count / POR_PAGINA) };
}

// Sin paginar: el archivo lleva todos los préstamos que cumplan el filtro
export async function exportar(filtros) {
  const prestamos = await Prestamo.findAll({
    where: filtrar(filtros),
    include: INCLUIR,
    order: [['fechaPrestamo', 'DESC'], ['id', 'DESC']],
  });

  return aCsv(
    ['Alumno', 'Libro', 'Fecha de préstamo', 'Fecha límite', 'Fecha de devolución', 'Estado'],
    prestamos
      .map(presentar)
      .map((p) => [p.alumno, p.libro, p.fechaPrestamo, p.fechaLimite, p.fechaDevolucion, p.estado]),
  );
}

export async function delAlumno(alumnoId) {
  const prestamos = await Prestamo.findAll({
    where: { alumnoId },
    include: INCLUIR,
    order: [['fechaPrestamo', 'DESC'], ['id', 'DESC']],
  });
  return prestamos.map(presentar);
}

export async function prestar({ libroId, alumnoId, fechaLimite }) {
  const id = await sequelize.transaction(async (transaction) => {
    const alumno = await Usuario.findOne({ where: { id: alumnoId, rol: 'alumno' }, transaction });
    if (!alumno) throw new AppError(404, 'Alumno no encontrado');

    // El bloqueo evita que dos préstamos simultáneos tomen la misma copia
    const ejemplar = await Ejemplar.findOne({
      where: { libroId, estado: 'disponible' },
      order: [['id', 'ASC']],
      lock: transaction.LOCK.UPDATE,
      skipLocked: true,
      transaction,
    });
    if (!ejemplar) throw new AppError(409, 'No hay ejemplares disponibles de este libro');

    await ejemplar.update({ estado: 'prestado' }, { transaction });
    const prestamo = await Prestamo.create(
      { ejemplarId: ejemplar.id, alumnoId, fechaPrestamo: fecha(), fechaLimite },
      { transaction },
    );
    return prestamo.id;
  });

  return presentar(await Prestamo.findByPk(id, { include: INCLUIR }));
}

export async function devolver(id) {
  if (!/^\d{1,9}$/.test(id)) throw new AppError(404, 'Préstamo no encontrado');

  await sequelize.transaction(async (transaction) => {
    const prestamo = await Prestamo.findByPk(id, { lock: transaction.LOCK.UPDATE, transaction });
    if (!prestamo) throw new AppError(404, 'Préstamo no encontrado');
    if (prestamo.estado === 'devuelto') throw new AppError(409, 'Ese préstamo ya fue devuelto');

    await prestamo.update({ estado: 'devuelto', fechaDevolucion: fecha() }, { transaction });
    await Ejemplar.update({ estado: 'disponible' }, { where: { id: prestamo.ejemplarId }, transaction });
  });

  return presentar(await Prestamo.findByPk(id, { include: INCLUIR }));
}