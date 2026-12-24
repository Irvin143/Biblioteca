import Categoria from './categoria.model.js';
import Ejemplar from './ejemplar.model.js';
import Libro from './libro.model.js';
import Prestamo from './prestamo.model.js';
import Usuario from './usuario.model.js';

Libro.hasMany(Ejemplar, { as: 'ejemplares', foreignKey: 'libroId' });
Ejemplar.belongsTo(Libro, { as: 'libro', foreignKey: 'libroId' });

Libro.belongsTo(Categoria, { as: 'categoria', foreignKey: 'categoriaId' });

Prestamo.belongsTo(Ejemplar, { as: 'ejemplar', foreignKey: 'ejemplarId' });
Prestamo.belongsTo(Usuario, { as: 'alumno', foreignKey: 'alumnoId' });

export { Categoria, Ejemplar, Libro, Prestamo, Usuario };