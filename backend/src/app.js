import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import env from './config/env.js';
import healthRoutes from './routes/health.routes.js';
import authRoutes from './routes/auth.routes.js';
import { noEncontrado, manejarErrores } from './middlewares/errores.js';

const app = express();
// Render está detrás de un proxy: necesario para identificar la IP real
app.set('trust proxy', 1);
app.use(helmet());
app.use(cors({ origin: env.frontendUrl }));
app.use(express.json());
app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use(noEncontrado);
app.use(manejarErrores);

export default app;
