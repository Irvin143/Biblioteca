export const up = async (knex) => {
  await knex.schema.createTable('prestamos', (t) => {
    t.increments('id');
    t.integer('ejemplar_id').notNullable().references('id').inTable('ejemplares').onDelete('RESTRICT');
    t.integer('alumno_id').notNullable().references('id').inTable('usuarios').onDelete('RESTRICT').index();
    t.date('fecha_prestamo').notNullable();
    t.date('fecha_limite').notNullable();
    t.date('fecha_devolucion');
    // "vencido" no se guarda: se calcula con fecha_limite, así nunca queda desactualizado
    t.enu('estado', ['activo', 'devuelto']).notNullable().defaultTo('activo');
  });
  // La base impide que un ejemplar tenga dos préstamos abiertos
  await knex.raw(
    'CREATE UNIQUE INDEX prestamo_abierto_unico ON prestamos (ejemplar_id) WHERE fecha_devolucion IS NULL',
  );
};

export const down = (knex) => knex.schema.dropTable('prestamos');