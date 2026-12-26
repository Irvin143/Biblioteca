import { z } from 'zod';
import { capitalizar } from '../utils/texto.js';

const password = z.string().min(8, 'La contraseña debe tener al menos 8 caracteres').max(72);

export const nuevoAlumnoSchema = z.object({
  nombre: z.string('El nombre es obligatorio').trim().min(1, 'El nombre es obligatorio').max(120).transform(capitalizar),
  email: z.string('El correo es obligatorio').trim().toLowerCase().pipe(z.email('Correo no válido')),
  password,
});

// Al editar, la contraseña solo se cambia si se envía
export const edicionAlumnoSchema = nuevoAlumnoSchema.extend({ password: password.optional() });