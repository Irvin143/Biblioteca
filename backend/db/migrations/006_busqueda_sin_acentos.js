// unaccent es una extensión de PostgreSQL que quita acentos: "Páramo" -> "Paramo"
export const up = (knex) => knex.raw('CREATE EXTENSION IF NOT EXISTS unaccent');

export const down = (knex) => knex.raw('DROP EXTENSION IF EXISTS unaccent');
