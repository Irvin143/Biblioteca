import { useEffect, useState, type FormEvent } from 'react'
import { buscarEnOpenLibrary, errorDeApi, registrarLibro, type Resultado } from '../api/openlibrary'
import { useToast } from '../context/toast'
import { urlPortada } from '../utils/portada'

export default function BuscarLibros() {
  const [texto, setTexto] = useState('')
  const [respuesta, setRespuesta] = useState<{ q: string; libros?: Resultado[]; error?: string }>()
  const q = texto.trim()

  // Autocompletado: busca cuando se deja de escribir
  useEffect(() => {
    if (q.length < 3) return
    const control = new AbortController()
    const espera = setTimeout(() => {
      buscarEnOpenLibrary(q, control.signal)
        .then((libros) => setRespuesta({ q, libros }))
        .catch((e) => {
          if (!control.signal.aborted) setRespuesta({ q, error: errorDeApi(e) })
        })
    }, 600)
    return () => {
      clearTimeout(espera)
      control.abort()
    }
  }, [q])

  const cargando = q.length >= 3 && respuesta?.q !== q
const faltanCaracteres = q.length > 0 && q.length < 3

    return (
    <>
        <h1 className="font-serif text-3xl font-semibold text-stone-900">Agregar libros</h1>
        <p className="mt-1 text-stone-500">Busca en Open Library por título, autor o ISBN.</p>

        <div className="mt-6 max-w-xl">
        <input
            type="search"
            aria-label="Buscar en Open Library"
            aria-describedby="ayuda-busqueda"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            maxLength={100}
            placeholder="Ej. cálculo diferencial o 9780060883287"
            className="w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 focus:border-emerald-700 focus:ring-3 focus:ring-emerald-700/15 focus:outline-none"
        />
        <p
            id="ayuda-busqueda"
            className={`mt-1.5 text-xs ${faltanCaracteres ? 'font-medium text-amber-700' : 'text-stone-500'}`}
        >
            Escribe al menos 3 caracteres para buscar.
        </p>
        </div>

      {cargando ? (
        <EsqueletoResultados />
      ) : q.length < 3 ? null : respuesta?.error ? (
        <p role="alert" className="mt-8 text-red-700">{respuesta.error}</p>
      ) : respuesta?.libros?.length === 0 ? (
        <p className="mt-8 text-stone-500">Sin resultados.</p>
      ) : (
        <ul className="mt-8 max-w-3xl space-y-3">
          {respuesta?.libros?.map((libro) => (
            <Fila key={`${libro.olid}-${libro.registrado}`} libro={libro} />
          ))}
        </ul>
      )}
    </>
  )
}

function EsqueletoResultados({ filas = 4 }: { filas?: number }) {
  return (
    <ul
      role="status"
      aria-live="polite"
      aria-label="Buscando libros"
      className="mt-8 max-w-3xl space-y-3"
    >
      <span className="sr-only">Buscando…</span>
      {Array.from({ length: filas }, (_, i) => (
        <li
          key={i}
          aria-hidden="true"
          className="flex flex-wrap items-center gap-4 rounded-xl border border-stone-200 bg-white p-3"
        >
          <div className="h-20 w-14 shrink-0 animate-pulse rounded bg-stone-200 motion-reduce:animate-none" />
          <div className="min-w-40 flex-1 space-y-2">
            <div className="h-4 w-2/3 animate-pulse rounded bg-stone-200 motion-reduce:animate-none" />
            <div className="h-3.5 w-1/3 animate-pulse rounded bg-stone-200/80 motion-reduce:animate-none" />
          </div>
          <div className="h-9 w-36 animate-pulse rounded-lg bg-stone-200/80 motion-reduce:animate-none" />
        </li>
      ))}
    </ul>
  )
}

function Fila({ libro }: { libro: Resultado }) {
  const toast = useToast()
  const [guardando, setGuardando] = useState(false)
  const [registrado, setRegistrado] = useState(libro.registrado)

  async function agregar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const copias = Number(new FormData(evento.currentTarget).get('copias'))
    setGuardando(true)
    try {
      await registrarLibro(libro, copias)
      setRegistrado(true)
      toast.exito('Libro agregado al catálogo.')
    } catch (e) {
      toast.error(errorDeApi(e))
    } finally {
      setGuardando(false)
    }
  }

  return (
    <li className="flex flex-wrap items-center gap-4 rounded-xl border border-stone-200 bg-white p-3">
      <div className="h-20 w-14 shrink-0 overflow-hidden rounded bg-emerald-900">
        {libro.coverId && (
          <img
            src={urlPortada(`/api/portadas/${libro.coverId}`)}
            alt=""
            loading="lazy"
            onError={(e) => e.currentTarget.remove()}
            className="size-full object-cover"
          />
        )}
      </div>
      <div className="min-w-40 flex-1">
        <h2 className="font-semibold text-stone-900">{libro.titulo}</h2>
        <p className="text-sm text-stone-500">
          {libro.autores}
          {libro.anioPublicacion && ` · ${libro.anioPublicacion}`}
        </p>
      </div>

      {registrado ? (
        <span className="text-sm font-medium text-emerald-800">Ya está en el catálogo</span>
      ) : (
        <form onSubmit={agregar} className="flex items-center gap-2 text-sm">
          <label className="flex items-center gap-2 text-stone-600">
            Copias
            <input name="copias" type="number" min={1} max={50} defaultValue={1} required className="w-16 rounded-lg border border-stone-300 px-2 py-1.5" />
          </label>
          <button disabled={guardando} className="cursor-pointer rounded-lg bg-emerald-900 px-4 py-2 font-semibold text-white hover:bg-emerald-800 disabled:cursor-wait disabled:opacity-60">
            {guardando ? 'Agregando…' : 'Agregar'}
          </button>
        </form>
      )}
    </li>
  )
}