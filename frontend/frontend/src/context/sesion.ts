import type { Sesion } from '../types/auth'

const CLAVE = 'biblioteca_sesion'

export function guardarSesion(sesion: Sesion, recordar: boolean) {
  cerrarSesion()
  const almacen = recordar ? localStorage : sessionStorage
  almacen.setItem(CLAVE, JSON.stringify(sesion))
}

// Lee la fecha de expiración del JWT. La firma solo la verifica el backend.
function expiro(token: string) {
  const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
  const { exp } = JSON.parse(atob(base64)) as { exp: number }
  return exp * 1000 <= Date.now()
}

export function getAuth(): Sesion | null {
  try {
    const valor = localStorage.getItem(CLAVE) ?? sessionStorage.getItem(CLAVE)
    if (!valor) return null

    const sesion = JSON.parse(valor) as Sesion
    if (expiro(sesion.token)) {
      cerrarSesion()
      return null
    }
    return sesion
  } catch {
    return null
  }
}

export function cerrarSesion() {
  localStorage.removeItem(CLAVE)
  sessionStorage.removeItem(CLAVE)
}
