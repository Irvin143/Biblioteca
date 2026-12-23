import type { Rol } from '../types/auth'

export const INICIO: Record<Rol, string> = {
  alumno: '/catalogo',
  bibliotecario: '/prestamos',
}
