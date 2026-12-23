import { isAxiosError } from 'axios'
import { cerrarSesion } from '../context/sesion'
import type { Credenciales, Rol, Sesion } from '../types/auth'
import { api } from './client'

export async function iniciarSesion(rol: Rol, credenciales: Credenciales) {
  const { data } = await api.post<Sesion>(`/auth/login/${rol}`, credenciales)
  return data
}

export async function salirDeSesion() {
  try {
    await api.post('/auth/logout')
  } finally {
    // La sesión local se borra aunque el servidor no responda
    cerrarSesion()
  }
}

export function mensajeDeError(error: unknown) {
  if (isAxiosError(error)) {
    if (error.response?.status === 401) return 'Correo o contraseña incorrectos.'
    if (error.response?.status === 429) return 'Demasiados intentos. Espera unos minutos.'
  }
  return 'No pudimos conectar con el servidor. Inténtalo de nuevo.'
}