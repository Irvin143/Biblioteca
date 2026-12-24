const CATEGORIAS = {
  Novela: ['OL274505W', 'OL503666W', 'OL1731119W', 'OL66554W'],
  'Ciencia ficción': ['OL450063W', 'OL1168083W'],
  Infantil: ['OL10263W'],
  Clásicos: ['OL32264086W'],
};

export const seed = async (knex) => {
  // Solo la primera vez: así no revive las categorías que se borren después
  if (await knex('categorias').first('id')) return;

  for (const [nombre, olids] of Object.entries(CATEGORIAS)) {
    const [{ id }] = await knex('categorias').insert({ nombre }).returning('id');
    await knex('libros').whereIn('olid', olids).whereNull('categoria_id').update({ categoria_id: id });
  }
};
