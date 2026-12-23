import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Ejemplar = sequelize.define(
  'Ejemplar',
  {
    libroId: { type: DataTypes.INTEGER, allowNull: false },
    codigoInventario: { type: DataTypes.STRING, allowNull: false, unique: true },
    estado: {
      type: DataTypes.ENUM('disponible', 'prestado', 'baja'),
      allowNull: false,
      defaultValue: 'disponible',
    },
  },
  { tableName: 'ejemplares', underscored: true, timestamps: false },
);

export default Ejemplar;