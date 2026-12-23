import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

export const Busqueda = sequelize.define(
  'Busqueda',
  {
    clave: { type: DataTypes.STRING, primaryKey: true },
    resultados: { type: DataTypes.JSONB, allowNull: false },
    guardadoEn: { type: DataTypes.DATE, allowNull: false },
  },
  { tableName: 'cache_busquedas', underscored: true, timestamps: false },
);

export const Portada = sequelize.define(
  'Portada',
  {
    coverId: { type: DataTypes.BIGINT, primaryKey: true },
    imagen: { type: DataTypes.BLOB, allowNull: false },
  },
  { tableName: 'portadas', underscored: true, timestamps: false },
);