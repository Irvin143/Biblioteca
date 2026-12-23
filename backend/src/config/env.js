require('dotenv').config({ quiet: true });

module.exports = {
  port: Number(process.env.PORT) || 4000,
  databaseUrl: process.env.DATABASE_URL,
  databaseUrlDirect: process.env.DATABASE_URL_UNPOOLED,
  databaseSsl: process.env.DATABASE_SSL === 'true',
  frontendUrl: (process.env.FRONTEND_URL || 'http://localhost:5173').replace(/\/+$/, ''),
};
