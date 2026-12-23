import { Sequelize } from 'sequelize';
import env from './env.js';

export default new Sequelize(env.databaseUrl, {
  dialect: 'postgres',
  logging: false,
  dialectOptions: env.databaseSsl ? { ssl: { require: true } } : {},
});
