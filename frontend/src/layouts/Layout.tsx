import { LogOut } from 'lucide-react'
import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { salirDeSesion } from '../api/auth'
import { Logo } from '../components/Logo'
import { ModalConfirmar } from '../components/ModalConfirmar'
import { getAuth } from '../context/sesion'
import type { Rol } from '../types/auth'

const MENU: Record<Rol, { ruta: string; nombre: string }[]> = {
  bibliotecario: [
    { ruta: '/prestamos', nombre: 'Préstamos' },
    { ruta: '/catalogo', nombre: 'Catálogo' },
    { ruta: '/buscar', nombre: 'Agregar libros' },
    { ruta: '/alumnos', nombre: 'Alumnos' },
  ],
  alumno: [
    { ruta: '/catalogo', nombre: 'Catálogo' },
    { ruta: '/mis-prestamos', nombre: 'Mis préstamos' },
  ],
}

export function Layout() {
  const navigate = useNavigate()
  const [abierto, setAbierto] = useState(false)
  const [confirmando, setConfirmando] = useState(false)
  const [saliendo, setSaliendo] = useState(false)
  const usuario = getAuth()?.usuario

  if (!usuario) return null

  async function salir() {
    setSaliendo(true)
    await salirDeSesion().catch(() => {})
    navigate('/', { replace: true })
  }

  return (
    <div className="min-h-screen bg-stone-50 lg:flex">
      <header className="flex items-center justify-between bg-emerald-950 p-4 text-amber-50 lg:hidden">
        <Logo />
        <button
          type="button"
          onClick={() => setAbierto((v) => !v)}
          aria-expanded={abierto}
          aria-controls="menu"
          className="rounded-lg border border-emerald-700 px-3 py-1.5 text-sm"
        >
          Menú
        </button>
      </header>

      <aside
        id="menu"
        className={`${abierto ? 'flex' : 'hidden'} flex-col bg-emerald-950 p-4 text-amber-50 lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0`}
      >
        <Logo className="hidden px-2 py-3 lg:flex" />

        <nav className="space-y-1 lg:mt-8">
          {MENU[usuario.rol].map(({ ruta, nombre }) => (
            <NavLink
              key={ruta}
              to={ruta}
              onClick={() => setAbierto(false)}
              className={({ isActive }) =>
                `block rounded-lg px-3 py-2.5 text-sm font-medium ${
                  isActive ? 'bg-emerald-800 text-white' : 'text-emerald-100/80 hover:bg-emerald-900'
                }`
              }
            >
              {nombre}
            </NavLink>
          ))}
        </nav>

        <div className="mt-4 border-t border-emerald-800 px-3 pt-4 lg:mt-auto">
          <p className="text-sm font-medium">{usuario.nombre}</p>
          <p className="text-xs text-emerald-100/60 capitalize">{usuario.rol}</p>
          <button
            type="button"
            onClick={() => setConfirmando(true)}
            className="mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-emerald-700 bg-emerald-900 px-3 py-2.5 text-sm font-semibold transition hover:border-red-700 hover:bg-red-700"
          >
            <LogOut size={18} aria-hidden="true" />
            Cerrar sesión
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 p-6 lg:p-10">
        <Outlet />
      </main>

      <ModalConfirmar
        abierto={confirmando}
        titulo="¿Cerrar sesión?"
        mensaje="¿De verdad quieres salir? Tendrás que volver a ingresar tu correo y contraseña."
        textoConfirmar={saliendo ? 'Saliendo…' : 'Sí, salir'}
        ocupado={saliendo}
        onConfirmar={salir}
        onCancelar={() => setConfirmando(false)}
      />
    </div>
  )
}