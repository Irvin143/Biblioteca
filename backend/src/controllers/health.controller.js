import sequelize from '../config/database.js';

export const check = async (req, res) => {
  try {
    await sequelize.authenticate();
    res.json({ api: 'ok', baseDeDatos: 'ok' });
  } catch {
    res.status(503).json({ api: 'ok', baseDeDatos: 'sin conexión' });
  }
};
