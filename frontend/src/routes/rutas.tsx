import { Navigate, Route, Routes } from 'react-router-dom'
import { getAuth } from '../context/sesion'
import { Layout } from '../layouts/Layout'
import BuscarLibros from '../pages/BuscarLibros'
import Catalogo from '../pages/Catalogo'
import Login from '../pages/Login'
import MisPrestamos from '../pages/MisPrestamos'
import Prestamos from '../pages/Prestamos'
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
          <Route path="/catalogo" element={<Catalogo />} />

          <Route element={<RutaProtegida roles={['alumno']} />}>
            <Route path="/mis-prestamos" element={<MisPrestamos />} />
          </Route>

          <Route element={<RutaProtegida roles={['bibliotecario']} />}>
            <Route path="/prestamos" element={<Prestamos />} />
            <Route path="/buscar" element={<BuscarLibros />} />
            <Route path="/alumnos" element={<EnConstruccion titulo="Alumnos" />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}