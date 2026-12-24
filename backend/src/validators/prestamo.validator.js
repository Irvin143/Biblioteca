import { z } from 'zod';
import { fecha } from '../utils/fechas.js';

export const prestamoSchema = z.object({
  libroId: z.number('Elige un libro').int().positive(),
  alumnoId: z.number('Elige un alumno').int().positive(),
  fechaLimite: z.iso
    .date('Fecha límite no válida')
    .refine((f) => f >= fecha(), 'La fecha límite no puede ser anterior a hoy')
    .refine((f) => f <= fecha(60), 'El préstamo no puede pasar de 60 días'),
});

export const filtrosPrestamoSchema = z.object({
  estado: z.enum(['activo', 'vencido', 'devuelto'], 'Estado no válido').optional(),
  q: z.string().trim().max(100, 'La búsqueda es demasiado larga').optional(),
  pagina: z.coerce.number('Página no válida').int().min(1).default(1),
});