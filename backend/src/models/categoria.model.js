import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Categoria = sequelize.define(
  'Categoria',
  { nombre: { type: DataTypes.STRING(60), allowNull: false } },
  { tableName: 'categorias', timestamps: false },
);

export default Categoria;
