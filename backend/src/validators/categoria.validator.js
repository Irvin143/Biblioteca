import { z } from 'zod';
import { capitalizar } from '../utils/texto.js';

export const categoriaSchema = z.object({
  nombre: z
    .string('El nombre es obligatorio')
    .trim()
    .min(1, 'El nombre es obligatorio')
    .max(60, 'Máximo 60 caracteres')
    .regex(/^[\p{L}\p{M} .'-]+$/u, 'El nombre solo puede llevar letras')
    .transform(capitalizar),
});
