import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Prestamo = sequelize.define(
  'Prestamo',
  {
    ejemplarId: { type: DataTypes.INTEGER, allowNull: false },
    alumnoId: { type: DataTypes.INTEGER, allowNull: false },
    fechaPrestamo: { type: DataTypes.DATEONLY, allowNull: false },
    fechaLimite: { type: DataTypes.DATEONLY, allowNull: false },
    fechaDevolucion: { type: DataTypes.DATEONLY },
    estado: { type: DataTypes.ENUM('activo', 'devuelto'), allowNull: false, defaultValue: 'activo' },
  },
  { tableName: 'prestamos', underscored: true, timestamps: false },
);

export default Prestamo;