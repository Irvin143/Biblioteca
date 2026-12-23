import { Navigate, Route, Routes } from 'react-router-dom'
import { getAuth } from '../context/sesion'
import Login from '../pages/Login'
import EnConstruccion from '../pages/EnConstruccion'
import { INICIO } from './inicio'
import { RutaProtegida } from './RutaProtegida'

// Si ya hay sesión, no tiene sentido mostrar el login
function RutaLogin() {
  const auth = getAuth()
  return auth ? <Navigate to={INICIO[auth.usuario.rol]} replace /> : <Login />
}

export function Rutas() {
  return (
    <Routes>
      {/* Pública */}
      <Route path="/" element={<RutaLogin />} />

      {/* Alumno y bibliotecario */}
      <Route element={<RutaProtegida roles={['alumno', 'bibliotecario']} />}>
        <Route path="/catalogo" element={<EnConstruccion titulo="Catálogo" />} />
      </Route>

      {/* Solo alumno */}
      <Route element={<RutaProtegida roles={['alumno']} />}>
        <Route path="/mis-prestamos" element={<EnConstruccion titulo="Mis préstamos" />} />
      </Route>

      {/* Solo bibliotecario */}
      <Route element={<RutaProtegida roles={['bibliotecario']} />}>
        <Route path="/prestamos" element={<EnConstruccion titulo="Préstamos" />} />
        <Route path="/alumnos" element={<EnConstruccion titulo="Alumnos" />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
