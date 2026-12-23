export const up = (knex) =>
  knex.schema
    .createTable('cache_busquedas', (t) => {
      t.string('clave', 150).primary();
      t.jsonb('resultados').notNullable();
      t.timestamp('guardado_en').notNullable().defaultTo(knex.fn.now());
    })
    .createTable('portadas', (t) => {
      t.bigInteger('cover_id').primary();
      t.binary('imagen').notNullable();
    });

export const down = (knex) => knex.schema.dropTable('portadas').dropTable('cache_busquedas');