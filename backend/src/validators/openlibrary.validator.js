import { z } from 'zod';
import { libroSchema } from './libro.validator.js';

export const busquedaSchema = z.object({
  q: z.string('Escribe qué buscar').trim().min(3, 'Escribe al menos 3 caracteres').max(100),
});

export const registroSchema = libroSchema.extend({
  olid: z.string().regex(/^OL\d+W$/, 'Identificador no válido'),
  coverId: z.number().int().positive().nullable(),
  copias: z.number('Indica cuántas copias').int().min(1).max(50),
});