import app from './app.js';
import env from './config/env.js';

if (!env.jwtSecret || env.jwtSecret.length < 32) {
  process.exit(1);
}

app.listen(env.port, () => console.log(`API en http://localhost:${env.port}`));
