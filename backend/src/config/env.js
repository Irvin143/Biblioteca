import dotenv from 'dotenv';

dotenv.config({ quiet: true });

export default {
  jwtSecret: process.env.JWT_SECRET,
  // 8 h cubre una jornada escolar sin dejar sesiones abiertas de un día a otro
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '8h',
  port: Number(process.env.PORT) || 4000,
  databaseUrl: process.env.DATABASE_URL,
  databaseUrlDirect: process.env.DATABASE_URL_UNPOOLED,
  databaseSsl: process.env.DATABASE_SSL === 'true',
  frontendUrl: (process.env.FRONTEND_URL || 'http://localhost:5173').replace(/\/+$/, ''),
};
