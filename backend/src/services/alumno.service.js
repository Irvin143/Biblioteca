import bcrypt from 'bcryptjs';
import Usuario from '../models/usuario.model.js';
import AppError from '../utils/AppError.js';

// Nunca se devuelve el hash de la contraseña
const publico = ({ id, nombre, email }) => ({ id, nombre, email });

export async function listar() {
  const alumnos = await Usuario.findAll({ where: { rol: 'alumno' }, order: [['nombre', 'ASC']] });
  return alumnos.map(publico);
}

export async function crear({ nombre, email, password }) {
  const passwordHash = await bcrypt.hash(password, 10);
  return publico(await Usuario.create({ nombre, email, passwordHash, rol: 'alumno' }));
}

export async function actualizar(id, { nombre, email, password }) {
  const alumno = /^\d{1,9}$/.test(id)
    ? await Usuario.findOne({ where: { id, rol: 'alumno' } })
    : null;
  if (!alumno) throw new AppError(404, 'Alumno no encontrado');

  alumno.set({ nombre, email });
  if (password) {
    alumno.passwordHash = await bcrypt.hash(password, 10);
    alumno.tokenVersion += 1; // cierra sus sesiones abiertas
  }
  return publico(await alumno.save());
}