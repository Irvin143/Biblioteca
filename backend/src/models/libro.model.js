import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Libro = sequelize.define(
  'Libro',
  {
    olid: { type: DataTypes.STRING, allowNull: false, unique: true },
    titulo: { type: DataTypes.STRING, allowNull: false },
    autores: { type: DataTypes.STRING, allowNull: false },
    anioPublicacion: { type: DataTypes.SMALLINT },
    portadaUrl: { type: DataTypes.STRING },
    isbn: { type: DataTypes.STRING },
    categoriaId: { type: DataTypes.INTEGER },
  },
  { tableName: 'libros', underscored: true, updatedAt: false },
);

export default Libro;