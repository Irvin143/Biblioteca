export const up = (knex) =>
  knex.schema.createTable('usuarios', (t) => {
    t.increments('id');
    t.string('nombre', 120).notNullable();
    t.string('email', 160).notNullable().unique();
    t.string('password_hash', 100).notNullable();
    t.enu('rol', ['bibliotecario', 'alumno']).notNullable();
    // Se incrementa al cerrar sesión para invalidar los tokens ya emitidos
    t.integer('token_version').notNullable().defaultTo(0);
    t.timestamp('created_at').notNullable().defaultTo(knex.fn.now());
  });

export const down = (knex) => knex.schema.dropTable('usuarios');
