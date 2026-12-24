import { Op } from 'sequelize';
import sequelize from '../config/database.js';
import { Categoria, Ejemplar, Libro } from '../models/index.js';
import AppError from '../utils/AppError.js';

const POR_PAGINA = 10;
const CATEGORIA = { model: Categoria, as: 'categoria', attributes: ['id', 'nombre'] };

// Los ejemplares dados de baja no cuentan en el total
const conDisponibilidad = (libro) => {
  const { ejemplares, ...datos } = libro.toJSON();
  return {
    ...datos,
    total: ejemplares.filter((e) => e.estado !== 'baja').length,
    disponibles: ejemplares.filter((e) => e.estado === 'disponible').length,
  };
};

export async function listar({ q, disponible, categoriaId, pagina }) {
    const condiciones = [];

    if (q) {
        // Se escapan los comodines para buscar el texto tal cual
        const patron = `%${q.replace(/[\\%_]/g, '\\$&')}%`;
        condiciones.push({
        [Op.or]: [{ titulo: { [Op.iLike]: patron } }, { autores: { [Op.iLike]: patron } }],
        });
    }

    if (disponible) {
        const operador = disponible === 'true' ? Op.in : Op.notIn;
        const conCopias = sequelize.literal("(SELECT libro_id FROM ejemplares WHERE estado = 'disponible')");
        condiciones.push({ id: { [operador]: conCopias } });
    }

    if (categoriaId) condiciones.push({ categoriaId });

    const { rows, count } = await Libro.findAndCountAll({
        where: { [Op.and]: condiciones },
        include: [{ model: Ejemplar, as: 'ejemplares', attributes: ['estado'] }, CATEGORIA],
        distinct: true,
        order: [['titulo', 'ASC']],
        limit: POR_PAGINA,
        offset: (pagina - 1) * POR_PAGINA,
    });

    return {
        libros: rows.map(conDisponibilidad),
        total: count,
        pagina,
        paginas: Math.ceil(count / POR_PAGINA),
    };
}

async function buscar(id) {
    const libro = /^\d{1,9}$/.test(id)
        ? await Libro.findByPk(id, {
            include: [{ model: Ejemplar, as: 'ejemplares' }, CATEGORIA],
            order: [[{ model: Ejemplar, as: 'ejemplares' }, 'id', 'ASC']],
        })
        : null;
    if (!libro) throw new AppError(404, 'Libro no encontrado');
    return libro;
    }

    export async function obtener(id) {
    const libro = await buscar(id);
    return { ...conDisponibilidad(libro), ejemplares: libro.toJSON().ejemplares };
}

// Crea el libro y sus copias en una sola transacción
export async function registrar({ coverId, copias, ...datos }) {
    if (await Libro.findOne({ where: { olid: datos.olid } })) {
        throw new AppError(409, 'Ese libro ya está en el catálogo');
    }

    const id = await sequelize.transaction(async (transaction) => {
        const libro = await Libro.create(
        { ...datos, portadaUrl: coverId ? `/api/portadas/${coverId}` : null },
        { transaction },
        );
        await Ejemplar.bulkCreate(
        Array.from({ length: copias }, (_, i) => ({
            libroId: libro.id,
            codigoInventario: `${libro.olid}-${i + 1}`,
        })),
        { transaction },
        );
        return libro.id;
    });

    return obtener(String(id));
}

export async function actualizar(id, datos) {
    const libro = await buscar(id);
    if (datos.categoriaId && !(await Categoria.findByPk(datos.categoriaId))) {
        throw new AppError(400, 'Esa categoría no existe');
    }
    await libro.update(datos);
    return obtener(id);
}

export async function agregarEjemplar(id) {
    const libro = await buscar(id);
    const numeros = libro.ejemplares.map((e) => Number(e.codigoInventario.split('-').pop()) || 0);
    const codigoInventario = `${libro.olid}-${Math.max(0, ...numeros) + 1}`;
    return Ejemplar.create({ libroId: libro.id, codigoInventario });
}

export async function cambiarEstado(id, estado) {
    const ejemplar = /^\d{1,9}$/.test(id) ? await Ejemplar.findByPk(id) : null;
    if (!ejemplar) throw new AppError(404, 'Ejemplar no encontrado');

    // La condición en el UPDATE evita cambiar uno que se acaba de prestar
    const [cambiados] = await Ejemplar.update(
        { estado },
        { where: { id, estado: { [Op.ne]: 'prestado' } } },
    );
    if (!cambiados) throw new AppError(409, 'El ejemplar está prestado; registra primero la devolución');

    return ejemplar.reload();
}