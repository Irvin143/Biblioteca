import { Navigate, Route, Routes } from 'react-router-dom'
import { getAuth } from '../context/sesion'
import { Layout } from '../layouts/Layout'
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

      {/* Protegidas: comparten el sidebar */}
      <Route element={<RutaProtegida roles={['alumno', 'bibliotecario']} />}>
        <Route element={<Layout />}>
          <Route path="/catalogo" element={<EnConstruccion titulo="Catálogo" />} />

          <Route element={<RutaProtegida roles={['alumno']} />}>
            <Route path="/mis-prestamos" element={<EnConstruccion titulo="Mis préstamos" />} />
          </Route>

          <Route element={<RutaProtegida roles={['bibliotecario']} />}>
            <Route path="/prestamos" element={<EnConstruccion titulo="Préstamos" />} />
            <Route path="/buscar" element={<EnConstruccion titulo="Agregar libros" />} />
            <Route path="/alumnos" element={<EnConstruccion titulo="Alumnos" />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}