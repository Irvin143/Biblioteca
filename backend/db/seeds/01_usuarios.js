import bcrypt from 'bcryptjs';

const USUARIOS = [
  ['Laura Méndez', 'laura@escuela.edu', 'bibliotecario'],
  ['Carlos Ruiz', 'carlos@escuela.edu', 'bibliotecario'],
  ['Ana Torres', 'ana@escuela.edu', 'alumno'],
  ['Luis García', 'luis@escuela.edu', 'alumno'],
  ['María López', 'maria@escuela.edu', 'alumno'],
  ['Diego Hernández', 'diego@escuela.edu', 'alumno'],
];

// Contraseñas solo para pruebas
const PASSWORDS = { bibliotecario: 'Biblio123!', alumno: 'Alumno123!' };

export const seed = async (knex) => {
  const filas = await Promise.all(
    USUARIOS.map(async ([nombre, email, rol]) => ({
      nombre,
      email,
      rol,
      password_hash: await bcrypt.hash(PASSWORDS[rol], 10),
    })),
  );
  // Se puede ejecutar en cada despliegue sin duplicar ni borrar datos
  await knex('usuarios').insert(filas).onConflict('email').ignore();
};
