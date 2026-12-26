import { ChevronLeft, ChevronRight, LogOut, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { salirDeSesion } from '../api/auth'
import { Logo } from '../components/Logo'
import { ModalConfirmar } from '../components/ModalConfirmar'
import { getAuth } from '../context/sesion'
import type { Rol } from '../types/auth'
import { useToast } from '../context/toast'

const MENU: Record<Rol, { ruta: string; nombre: string }[]> = {
  bibliotecario: [
    { ruta: '/dashboard', nombre: 'Dashboard' },
    { ruta: '/prestamos', nombre: 'Préstamos' },
    { ruta: '/catalogo', nombre: 'Catálogo' },
    { ruta: '/buscar', nombre: 'Agregar libros' },
    { ruta: '/alumnos', nombre: 'Alumnos' },
    { ruta: '/categorias', nombre: 'Categorías' },
  ],
  alumno: [
    { ruta: '/catalogo', nombre: 'Catálogo' },
    { ruta: '/mis-prestamos', nombre: 'Mis préstamos' },
  ],
}

export function Layout() {
    const navigate = useNavigate()
    const [abierto, setAbierto] = useState(false)
    const [plegado, setPlegado] = useState(false)
    const [confirmando, setConfirmando] = useState(false)
    const [saliendo, setSaliendo] = useState(false)
    const usuario = getAuth()?.usuario
    const toast = useToast()

  if (!usuario) return null

  const itemsMenu = MENU[usuario.rol] ?? MENU.alumno

  async function salir() {
    setSaliendo(true)
    await salirDeSesion().catch(() => {})
    toast.exito(`Has cerrado sesión correctamente.`)
    navigate('/', { replace: true })
  }

  return (
    <div className="min-h-screen bg-stone-50 lg:flex">
      <a
        href="#contenido-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-emerald-900 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Saltar al contenido principal
      </a>

      <header className="flex items-center justify-between bg-emerald-950 p-4 text-amber-50 lg:hidden">
        <NavLink to={itemsMenu[0]?.ruta ?? '/catalogo'} aria-label="Inicio de biblioteca">
          <Logo />
        </NavLink>
        <button
          type="button"
          onClick={() => setAbierto((v) => !v)}
          aria-expanded={abierto}
          aria-controls="menu-navegacion"
          aria-label={abierto ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'}
          className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-emerald-700 p-2 text-amber-50 transition hover:bg-emerald-900"
        >
          {abierto ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
        </button>
      </header>

      <aside
        id="menu-navegacion"
        aria-label="Barra lateral de navegación"
        className={`${abierto ? 'flex' : 'hidden'} flex-col bg-emerald-950 p-4 text-amber-50 transition-[width] duration-200 lg:sticky lg:top-0 lg:flex lg:h-screen lg:shrink-0 ${
          plegado ? 'lg:w-20' : 'lg:w-64'
        }`}
      >
        <div
          className={`hidden items-center px-2 py-3 lg:flex ${
            plegado ? 'justify-center' : 'justify-between'
          }`}
        >
          {!plegado && (
            <NavLink to={itemsMenu[0]?.ruta ?? '/catalogo'} aria-label="Inicio de biblioteca">
              <Logo />
            </NavLink>
          )}
          <button
            type="button"
            onClick={() => setPlegado((v) => !v)}
            aria-expanded={!plegado}
            aria-label={plegado ? 'Expandir barra lateral' : 'Plegar barra lateral'}
            title={plegado ? 'Expandir menú' : 'Plegar menú'}
            className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-emerald-800 bg-emerald-900/70 p-1.5 text-emerald-100 transition hover:bg-emerald-800 hover:text-white"
          >
            {plegado ? (
              <ChevronRight size={18} aria-hidden="true" />
            ) : (
              <ChevronLeft size={18} aria-hidden="true" />
            )}
          </button>
        </div>

        <nav aria-label="Navegación principal" className="space-y-1 lg:mt-6">
          <ul className="space-y-1">
            {itemsMenu.map(({ ruta, nombre }) => (
              <li key={ruta}>
                <NavLink
                  to={ruta}
                  title={plegado ? nombre : undefined}
                  onClick={() => setAbierto(false)}
                  className={({ isActive }) =>
                    `flex items-center rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                      plegado ? 'lg:justify-center lg:px-2' : ''
                    } ${
                      isActive
                        ? 'bg-emerald-800 text-white'
                        : 'text-emerald-100/80 hover:bg-emerald-900'
                    }`
                  }
                >
                  <span className={plegado ? 'lg:sr-only' : 'truncate'}>{nombre}</span>
                  {plegado && (
                    <span
                      aria-hidden="true"
                      className="hidden text-xs font-semibold uppercase lg:inline"
                    >
                      {nombre.slice(0, 2)}
                    </span>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-4 border-t border-emerald-800 pt-4 lg:mt-auto">
          {!plegado && (
            <div className="px-3">
              <p className="truncate text-sm font-medium">{usuario.nombre}</p>
              <p className="text-xs text-emerald-100/60 capitalize">{usuario.rol}</p>
            </div>
          )}
          <button
            type="button"
            onClick={() => setConfirmando(true)}
            title={plegado ? 'Cerrar sesión' : undefined}
            aria-label="Cerrar sesión"
            className={`mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-emerald-700 bg-emerald-900 px-3 py-2.5 text-sm font-semibold transition hover:border-red-700 hover:bg-red-700 ${
              plegado ? 'lg:px-2' : ''
            }`}
          >
            <LogOut size={18} aria-hidden="true" />
            <span className={plegado ? 'lg:sr-only' : ''}>Cerrar sesión</span>
          </button>
        </div>
      </aside>

      <main id="contenido-principal" tabIndex={-1} className="min-w-0 flex-1 p-6 lg:p-10">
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