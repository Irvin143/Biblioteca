export const up = async (knex) => {
  await knex.schema.createTable('categorias', (t) => {
    t.increments('id');
    t.string('nombre', 60).notNullable();
  });
  // "Novela" y "novela" cuentan como la misma
  await knex.raw('CREATE UNIQUE INDEX categoria_nombre_unico ON categorias (lower(nombre))');

  // Al borrar una categoría, sus libros solo se quedan sin ella
  await knex.schema.alterTable('libros', (t) => {
    t.integer('categoria_id').references('id').inTable('categorias').onDelete('SET NULL').index();
  });
};

export const down = async (knex) => {
  await knex.schema.alterTable('libros', (t) => t.dropColumn('categoria_id'));
  await knex.schema.dropTable('categorias');
};
