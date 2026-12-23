const { Sequelize } = require('sequelize');
const env = require('./env');

module.exports = new Sequelize(env.databaseUrl, {
  dialect: 'postgres',
  logging: false,
  dialectOptions: env.databaseSsl ? { ssl: { require: true } } : {},
});
