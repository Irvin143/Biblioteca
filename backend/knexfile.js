const env = require('./src/config/env');

module.exports = {
  client: 'pg',
  connection: {
    // Las migraciones usan la conexión directa de Neon (sin pooler) si existe
    connectionString: env.databaseUrlDirect || env.databaseUrl,
    ssl: env.databaseSsl ? { rejectUnauthorized: true } : false,
  },
  migrations: { directory: './db/migrations' },
  seeds: { directory: './db/seeds' },
};
