const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const env = require('./config/env');
const healthRoutes = require('./routes/health.routes');

const app = express();
// Render está detrás de un proxy: necesario para identificar la IP real
app.set('trust proxy', 1);
app.use(helmet());
app.use(cors({ origin: env.frontendUrl }));
app.use(express.json());
app.use('/api/health', healthRoutes);

module.exports = app;
