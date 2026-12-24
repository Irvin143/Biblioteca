import { z } from 'zod';

export const filtrosSchema = z.object({
  q: z.string().trim().max(100).optional(),
  disponible: z.enum(['true', 'false']).optional(),
  categoriaId: z.coerce.number('Categoría no válida').int().positive().optional(),
  pagina: z.coerce.number('Página no válida').int().min(1).default(1),
});

export const libroSchema = z.object({
  titulo: z.string('El título es obligatorio').trim().min(1, 'El título es obligatorio').max(300),
  autores: z.string('El autor es obligatorio').trim().min(1, 'El autor es obligatorio').max(500),
  anioPublicacion: z.number('Año no válido').int().min(-3000).max(2100).nullable(),
  isbn: z
    .string()
    .regex(/^(\d{9}[\dX]|\d{13})$/, 'El ISBN debe tener 10 o 13 caracteres')
    .nullable(),
  categoriaId: z.number('Categoría no válida').int().positive().nullable().optional(),
});

// "prestado" no se puede asignar a mano: solo lo cambian los préstamos
export const estadoSchema = z.object({
  estado: z.enum(['disponible', 'baja'], 'Estado no válido'),
});