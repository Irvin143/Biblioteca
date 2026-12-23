const env = require('./src/config/env');

module.exports = {
  client: 'pg',
  connection: {
    connectionString: env.databaseUrl,
    ssl: env.databaseSsl ? { rejectUnauthorized: true } : false,
  },
  migrations: { directory: './db/migrations' },
  seeds: { directory: './db/seeds' },
};
