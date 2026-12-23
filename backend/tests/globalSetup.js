import createKnex from 'knex';

export default async () => {
  await import('./setup.js');
  const { default: config } = await import('../knexfile.js');
  const knex = createKnex(config);
  await knex.migrate.latest();
  await knex.seed.run();
  await knex.destroy();
};
