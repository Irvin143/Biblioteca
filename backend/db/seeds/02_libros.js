// Datos locales: el seeder funciona sin consultar Open Library
const LIBROS = [
  // olid, título, autor, año, ejemplares
  ['OL274505W', 'Cien años de soledad', 'Gabriel García Márquez', 1967, 3],
  ['OL503666W', 'Don Quijote de la Mancha', 'Miguel de Cervantes', 1605, 2],
  ['OL1731119W', 'Pedro Páramo', 'Juan Rulfo', 1955, 3],
  ['OL10263W', 'El principito', 'Antoine de Saint-Exupéry', 1943, 4],
  ['OL450063W', 'Frankenstein', 'Mary Shelley', 1818, 2],
  ['OL66554W', 'Orgullo y prejuicio', 'Jane Austen', 1813, 2],
  ['OL1168083W', '1984', 'George Orwell', 1949, 2],
  ['OL32264086W', 'La Odisea', 'Homero', null, 1],
];

export const seed = async (knex) => {
  for (const [olid, titulo, autores, anio, copias] of LIBROS) {
    // Si el libro ya existe no se modifica, para no pisar ediciones
    await knex('libros')
      .insert({ olid, titulo, autores, anio_publicacion: anio })
      .onConflict('olid')
      .ignore();

    const { id } = await knex('libros').where({ olid }).first('id');
    const ejemplares = Array.from({ length: copias }, (_, i) => ({
      libro_id: id,
      codigo_inventario: `${olid}-${i + 1}`,
    }));
    await knex('ejemplares').insert(ejemplares).onConflict('codigo_inventario').ignore();
  }
};