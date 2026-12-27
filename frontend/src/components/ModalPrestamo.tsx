import { Search, X } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { listarLibros } from '../api/libros'
import { errorDeApi } from '../api/openlibrary'
import { crearPrestamo, listarAlumnos } from '../api/prestamos'
import { useToast } from '../context/toast'
import type { Libro } from '../types/libro'
import type { Alumno } from '../types/prestamo'
import { Modal } from './Modal'

const CAMPO = 'mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 focus:border-emerald-700 focus:ring-3 focus:ring-emerald-700/15 focus:outline-none'

const enDias = (dias: number) => {
  const d = new Date()
  d.setDate(d.getDate() + dias)
  return d.toLocaleDateString('en-CA') // AAAA-MM-DD en hora local
}

interface Props {
  onCerrar: () => void
  onCreado: () => void
}

export function ModalPrestamo({ onCerrar, onCreado }: Props) {
  const toast = useToast()
  const [alumnos, setAlumnos] = useState<Alumno[]>([])
  const [libros, setLibros] = useState<Libro[]>([])
  const [busqueda, setBusqueda] = useState('')
  const [libroSeleccionado, setLibroSeleccionado] = useState<Libro | null>(null)
  const [abierto, setAbierto] = useState(false)
  const [buscando, setBuscando] = useState(false)
  const [enviando, setEnviando] = useState(false)

  useEffect(() => {
    listarAlumnos().then(setAlumnos).catch((e) => toast.error(errorDeApi(e)))
  }, [toast])

  // Solo se ofrecen libros con copias disponibles
  useEffect(() => {
    const control = new AbortController()
    const espera = setTimeout(() => {
      setBuscando(true)
      listarLibros({ q: busqueda.trim() || undefined, disponible: true, pagina: 1 }, control.signal)
        .then((datos) => setLibros(datos.libros))
        .catch(() => {})
        .finally(() => {
          if (!control.signal.aborted) setBuscando(false)
        })
    }, 300)
    return () => {
      clearTimeout(espera)
      control.abort()
    }
  }, [busqueda])

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (!libroSeleccionado) {
      toast.error('Selecciona un libro disponible.')
      return
    }
    const datos = new FormData(evento.currentTarget)
    setEnviando(true)
    try {
      await crearPrestamo({
        alumnoId: Number(datos.get('alumnoId')),
        libroId: libroSeleccionado.id,
        fechaLimite: String(datos.get('fechaLimite')),
      })
      toast.exito('Préstamo registrado.')
      onCreado()
      onCerrar()
    } catch (e) {
      toast.error(errorDeApi(e))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <Modal etiqueta="Nuevo préstamo" ancho="w-[min(28rem,calc(100vw-2rem))]" onCerrar={onCerrar}>
      <h2 className="border-b border-stone-100 px-6 py-4 font-serif text-xl font-semibold text-stone-900">Nuevo préstamo</h2>
      <form onSubmit={enviar} className="grid gap-4 p-6 text-sm text-stone-600">
        <label>
          Alumno
          <select name="alumnoId" required className={CAMPO}>
            <option value="">Selecciona…</option>
            {alumnos.map((a) => (
              <option key={a.id} value={a.id}>{a.nombre}</option>
            ))}
          </select>
        </label>

        <div className="relative min-w-0">
            <label htmlFor="buscar-libro" className="block">Libro disponible</label>

          {libroSeleccionado ? (
            <div className="mt-1 flex items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-stone-900">
              <div className="min-w-0">
                <p className="truncate font-medium">{libroSeleccionado.titulo}</p>
                {libroSeleccionado.autores && (
                  <p className="truncate text-xs text-stone-500">{libroSeleccionado.autores}</p>
                )}
              </div>
              <button
                type="button"
                aria-label="Cambiar libro"
                onClick={() => {
                  setLibroSeleccionado(null)
                  setBusqueda('')
                  setAbierto(true)
                }}
                className="cursor-pointer rounded p-1 text-stone-500 hover:bg-emerald-100 hover:text-stone-800"
              >
                <X size={16} />
              </button>
            </div>
          ) : (
           <div className="mt-1">
            <div className="relative">
                <Search
                size={16}
                className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-stone-400"
                aria-hidden="true"
                />
                <input
                id="buscar-libro"
                type="search"
                autoComplete="off"
                value={busqueda}
                onFocus={() => setAbierto(true)}
                onBlur={() => setTimeout(() => setAbierto(false), 150)}
                onChange={(e) => {
                    setBusqueda(e.target.value)
                    setAbierto(true)
                }}
                placeholder="Buscar por título o autor…"
                className="w-full rounded-lg border border-stone-300 bg-white py-2 pr-3 pl-9 focus:border-emerald-700 focus:ring-3 focus:ring-emerald-700/15 focus:outline-none"
                />
            </div>

            {abierto && (
                <ul className="mt-1.5 divide-y divide-stone-100 rounded-lg border border-stone-200 bg-white shadow-sm"> {buscando ? (
                    <li className="px-3 py-2 text-stone-400">Buscando…</li>
                    ) : libros.length === 0 ? (
                    <li className="px-3 py-2 text-stone-400">Sin libros disponibles con esa búsqueda.</li>
                    ) : (
                    libros.slice(0, 5).map((l) => (
                        <li key={l.id}>
                        <button
                            type="button"
                            onMouseDown={(e) => {
                            e.preventDefault()
                            setLibroSeleccionado(l)
                            setAbierto(false)
                            }}
                            className="flex w-full cursor-pointer flex-col px-3 py-2 text-left hover:bg-stone-50"
                        >
                            <span className="font-medium text-stone-900">{l.titulo}</span>
                            {l.autores && <span className="text-xs text-stone-500">{l.autores}</span>}
                        </button>
                        </li>
                    ))
                    )}
                </ul>
                )}
            </div>
          )}
        </div>

        <label>
          Fecha límite
          <input type="date" name="fechaLimite" required min={enDias(0)} max={enDias(60)} defaultValue={enDias(7)} className={CAMPO} />
        </label>
        <button disabled={enviando} className="mt-2 cursor-pointer rounded-lg bg-emerald-900 py-2.5 font-semibold text-white hover:bg-emerald-800 disabled:cursor-wait disabled:opacity-60">
          {enviando ? 'Guardando…' : 'Registrar préstamo'}
        </button>
      </form>
    </Modal>
  )
}