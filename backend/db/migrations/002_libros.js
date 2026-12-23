export const up = (knex) =>
  knex.schema
    .createTable('libros', (t) => {
      t.increments('id');
      t.string('olid', 20).notNullable().unique(); // evita libros duplicados
      t.string('titulo', 300).notNullable();
      t.string('autores', 500).notNullable();
      t.smallint('anio_publicacion');
      t.string('portada_url', 500);
      t.string('isbn', 13);
      t.timestamp('created_at').notNullable().defaultTo(knex.fn.now());
    })
    .createTable('ejemplares', (t) => {
      t.increments('id');
      t.integer('libro_id').notNullable().references('id').inTable('libros').onDelete('RESTRICT').index();
      t.string('codigo_inventario', 30).notNullable().unique();
      t.enu('estado', ['disponible', 'prestado', 'baja']).notNullable().defaultTo('disponible');
    });

export const down = (knex) => knex.schema.dropTable('ejemplares').dropTable('libros');