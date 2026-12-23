import app from './app.js';
import env from './config/env.js';

if (!env.jwtSecret || env.jwtSecret.length < 32) {
  console.error('Define JWT_SECRET con al menos 32 caracteres en el archivo .env');
  process.exit(1);
}

app.listen(env.port, () => console.log(`API en http://localhost:${env.port}`));
