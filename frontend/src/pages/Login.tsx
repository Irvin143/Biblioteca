import { Eye, EyeOff, Loader2, Mail } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { iniciarSesion, mensajeDeError } from '../api/auth'
import { CampoTexto } from '../components/CampoTexto'
import { Logo } from '../components/Logo'
import { guardarSesion } from '../context/sesion'
import { useToast } from '../context/toast'
import { INICIO } from '../routes/inicio'
import type { Rol } from '../types/auth'

const ROLES: { valor: Rol; nombre: string }[] = [
  { valor: 'alumno', nombre: 'Alumno' },
  { valor: 'bibliotecario', nombre: 'Bibliotecario' },
]

export default function Login() {
  const navigate = useNavigate()
  const toast = useToast()
  const [rol, setRol] = useState<Rol>('alumno')
  const [verPassword, setVerPassword] = useState(false)
  const [enviando, setEnviando] = useState(false)

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const datos = new FormData(evento.currentTarget)
    setEnviando(true)

    try {
      const sesion = await iniciarSesion(rol, {
        email: String(datos.get('email')).trim(),
        password: String(datos.get('password')),
      })
      guardarSesion(sesion, datos.has('recordar'))
      toast.exito(`Bienvenido, ${sesion.usuario.nombre}`)
      navigate(INICIO[sesion.usuario.rol], { replace: true })
    } catch (e) {
      toast.error(mensajeDeError(e))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <main className="grid min-h-screen bg-stone-100/70 lg:grid-cols-2">
      {/* Panel izquierdo: identidad editorial */}
      <aside className="hidden flex-col justify-between bg-emerald-950 p-12 text-amber-50 lg:flex">
        <Logo />
        <div className="space-y-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-700/70 bg-emerald-900/60 px-3 py-1 text-xs font-medium text-emerald-100">
            Acceso institucional
          </span>
          <p className="max-w-md font-serif text-4xl leading-tight">
            Cada libro es una puerta. Aquí guardamos las llaves.
          </p>
          <p className="max-w-sm text-sm leading-relaxed text-emerald-100/75">
            Consulta el catálogo, revisa disponibilidad y administra préstamos desde un mismo portal.
          </p>
        </div>
        <Estante />
      </aside>

      {/* Panel derecho: tarjeta con cuerpo, acciones y pie */}
      <section className="flex flex-col items-center justify-center px-6 py-10">
        <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-stone-200/90 bg-white p-8 shadow-sm sm:p-10">
          <div
            className={`transition duration-200 ${
              enviando ? 'pointer-events-none blur-[2px] select-none' : ''
            }`}
          >
            <Logo className="mb-8 text-emerald-900 lg:hidden" />

            <div>
              <span className="text-xs font-semibold tracking-wider text-emerald-800 uppercase">
                Portal de biblioteca
              </span>
            </div>

            <h1 className="mt-2 font-serif text-3xl font-semibold text-stone-900">Iniciar sesión</h1>
            <p className="mt-1.5 text-sm text-stone-500">
              Elige tu perfil e ingresa tus datos.
            </p>

            <form onSubmit={enviar} className="mt-7 space-y-5">
              <fieldset className="relative grid grid-cols-2 rounded-xl bg-stone-200/70 p-1">
                <legend className="sr-only">Perfil</legend>
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute top-1 bottom-1 left-1 w-[calc(50%-0.25rem)] rounded-lg bg-white shadow-sm transition-transform duration-200 ease-out motion-reduce:transition-none ${
                    rol === ROLES[1].valor ? 'translate-x-full' : 'translate-x-0'
                  }`}
                />

                {ROLES.map(({ valor, nombre }) => (
                  <label
                    key={valor}
                    className="relative z-10 cursor-pointer rounded-lg py-2 text-center text-sm font-medium text-stone-600 transition-colors duration-200 has-checked:text-emerald-900 has-focus-visible:ring-2 has-focus-visible:ring-emerald-700 motion-reduce:transition-none"
                  >
                    <input
                      type="radio"
                      name="rol"
                      className="sr-only"
                      checked={rol === valor}
                      onChange={() => {
                        setRol(valor)
                      }}
                    />
                    {nombre}
                  </label>
                ))}
              </fieldset>

              <CampoTexto
                etiqueta="Correo electrónico"
                name="email"
                type="email"
                autoComplete="username"
                placeholder="nombre@escuela.edu"
                required
              />

              <CampoTexto
                etiqueta="Contraseña"
                name="password"
                type={verPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                accion={
                  <button
                    type="button"
                    onClick={() => setVerPassword((v) => !v)}
                    aria-label={verPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded px-2 py-1 text-sm font-medium text-emerald-800 hover:bg-emerald-50"
                  >
                    {verPassword ? (
                      <>
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                        <span>Ocultar</span>
                      </>
                    ) : (
                      <>
                        <Eye className="h-4 w-4" aria-hidden="true" />
                        <span>Ver</span>
                      </>
                    )}
                  </button>
                }
              />

              <div className="text-sm">
                <label className="flex cursor-pointer items-center gap-2 text-stone-600">
                  <input type="checkbox" name="recordar" className="size-4 accent-emerald-800" />
                  Mantener sesión iniciada
                </label>
              </div>

              <button
                type="submit"
                disabled={enviando}
                className="w-full cursor-pointer rounded-lg bg-emerald-900 py-3 font-semibold text-white transition hover:bg-emerald-800 focus-visible:ring-3 focus-visible:ring-emerald-700/40 focus-visible:outline-none disabled:cursor-wait disabled:opacity-60"
              >
                {enviando ? 'Ingresando…' : 'Ingresar'}
              </button>
            </form>

            <div className="mt-7 border-t border-stone-100 pt-5 text-center text-xs text-stone-500">
              <p className="inline-flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 text-stone-500" aria-hidden="true" />
                ¿Problemas con tu cuenta? Contacta a soporte de biblioteca.
              </p>
            </div>
          </div>

          {enviando && (
            <div
              role="status"
              aria-live="polite"
              className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-white/75 backdrop-blur-[2px]"
            >
              <Loader2
                className="h-10 w-10 animate-spin text-emerald-900 motion-reduce:animate-none"
                aria-hidden="true"
              />
              <p className="text-sm font-semibold text-emerald-950">Iniciando sesión…</p>
            </div>
          )}
        </div>

        <footer className="mt-6 text-xs text-stone-500">© 2026 Biblioteca Alejandría</footer>
      </section>
    </main>
  )
}

const LOMOS = [
  'h-20 bg-amber-200',
  'h-28 bg-emerald-700',
  'h-24 bg-orange-300',
  'h-16 bg-stone-300',
  'h-26 bg-amber-500',
  'h-22 bg-emerald-600',
  'h-28 bg-rose-300',
  'h-18 bg-amber-100',
]

function Estante() {
  return (
    <div aria-hidden="true" className="flex items-end gap-2 border-b-4 border-amber-900/70">
      {LOMOS.map((lomo) => (
        <span key={lomo} className={`w-8 rounded-t-sm ${lomo}`} />
      ))}
    </div>
  )
}