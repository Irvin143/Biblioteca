import { QueryTypes } from 'sequelize';
import sequelize from '../config/database.js';
import { fecha } from '../utils/fechas.js';

const consultar = (sql, replacements) =>
  sequelize.query(sql, { replacements, type: QueryTypes.SELECT });

// Los últimos 6 meses como 'AAAA-MM', terminando en el actual
function ultimosMeses(cantidad = 6) {
  const [anio, mes] = fecha().split('-').map(Number);
  return Array.from({ length: cantidad }, (_, i) =>
    new Date(Date.UTC(anio, mes - cantidad + i, 1)).toISOString().slice(0, 7),
  );
}

export async function resumen() {
  const meses = ultimosMeses();

  const [[totales], masPrestados, porMes] = await Promise.all([
    consultar(
      `SELECT
         (SELECT COUNT(*)::int FROM libros) AS libros,
         (SELECT COUNT(*)::int FROM ejemplares WHERE estado = 'disponible') AS disponibles,
         (SELECT COUNT(*)::int FROM prestamos WHERE estado = 'activo') AS activos,
         (SELECT COUNT(*)::int FROM prestamos
           WHERE estado = 'activo' AND fecha_limite < :hoy) AS vencidos`,
      { hoy: fecha() },
    ),
    consultar(
      `SELECT l.id, l.titulo, COUNT(*)::int AS prestamos
         FROM prestamos p
         JOIN ejemplares e ON e.id = p.ejemplar_id
         JOIN libros l ON l.id = e.libro_id
        GROUP BY l.id, l.titulo
        ORDER BY prestamos DESC, l.titulo
        LIMIT 5`,
    ),
    consultar(
      `SELECT to_char(fecha_prestamo, 'YYYY-MM') AS mes, COUNT(*)::int AS prestamos
         FROM prestamos
        WHERE fecha_prestamo >= :desde
        GROUP BY 1`,
      { desde: `${meses[0]}-01` },
    ),
  ]);

  // Los meses sin préstamos también aparecen, con cero
  const conteo = new Map(porMes.map((fila) => [fila.mes, fila.prestamos]));

  return {
    totales,
    masPrestados,
    porMes: meses.map((mes) => ({ mes, prestamos: conteo.get(mes) ?? 0 })),
  };
}
