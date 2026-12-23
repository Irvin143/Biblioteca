import { Navigate, Outlet } from 'react-router-dom'
import { getAuth } from '../context/sesion'
import type { Rol } from '../types/auth'

const INICIO: Record<Rol, string> = {
  alumno: '/catalogo',
  bibliotecario: '/prestamos',
}


export function RutaProtegida({ roles }: { roles: Rol[] }) {
  const auth = getAuth()

  if (!auth) return <Navigate to="/" replace />
  if (!roles.includes(auth.usuario.rol)) {
    return <Navigate to={INICIO[auth.usuario.rol]} replace />
  }

  return <Outlet />
}
