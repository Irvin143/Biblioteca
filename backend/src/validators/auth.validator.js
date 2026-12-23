import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string('El correo es obligatorio').trim().toLowerCase().pipe(z.email('Correo no válido')),
  password: z
    .string('La contraseña es obligatoria')
    .min(1, 'La contraseña es obligatoria')
    .max(72, 'Contraseña demasiado larga'),
});
