import { useEffect, useState, type FormEvent } from 'react'
import { buscarEnOpenLibrary, errorDeApi, registrarLibro, type Resultado } from '../api/openlibrary'
import { ModalAgregarLibro } from '../components/ModalAgregarLibro'
import { Paginacion } from '../components/Paginacion'
import { useToast } from '../context/toast'
import { urlPortada } from '../utils/portada'
import { Minus, Plus } from 'lucide-react'

const POR_PAGINA = 10

export default function BuscarLibros() {
  const [texto, setTexto] = useState('')
  const [respuesta, setRespuesta] = useState<{ q: string; libros?: Resultado[]; error?: string }>()
  const [pagina, setPagina] = useState(1)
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
  const libros = respuesta?.libros ?? []

  // Se guarda en la lista para que no se pierda al cambiar de página
  const marcarRegistrado = (olid: string) =>
    setRespuesta(
      (r) => r && { ...r, libros: r.libros?.map((l) => (l.olid === olid ? { ...l, registrado: true } : l)) },
    )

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
            onChange={(e) => {
              setTexto(e.target.value)
              setPagina(1)
            }}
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
        <div className="max-w-3xl">
          <ul className="mt-8 space-y-3">
            {libros.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA).map((libro) => (
              <Fila key={libro.olid} libro={libro} onRegistrado={marcarRegistrado} />
            ))}
          </ul>
          <Paginacion pagina={pagina} paginas={Math.ceil(libros.length / POR_PAGINA)} onCambiar={setPagina} />
        </div>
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

function Fila({ libro, onRegistrado }: { libro: Resultado; onRegistrado: (olid: string) => void }) {
  const toast = useToast()
  const [guardando, setGuardando] = useState(false)
  const [copias, setCopias] = useState(1)
  const [eligiendo, setEligiendo] = useState(false)

  // El botón de la lista solo abre el modal; se guarda al confirmar
  function pedirCategoria(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setEligiendo(true)
  }

  async function agregar(categoriaId: number | null) {
    setGuardando(true)
    try {
      await registrarLibro(libro, copias, categoriaId)
      onRegistrado(libro.olid)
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

      {libro.registrado ? (
        <span className="text-sm font-medium text-emerald-800">Ya está en el catálogo</span>
      ) : (
        <form onSubmit={pedirCategoria} className="flex items-center gap-2 text-sm">
          <div className="flex items-center gap-2 text-stone-600">
  <span>Copias</span>
  <div className="flex items-stretch overflow-hidden rounded-lg border border-stone-300 bg-white">
    <button
      type="button"
      aria-label="Disminuir copias"
      disabled={copias <= 1}
      onClick={() => setCopias((c) => Math.max(1, c - 1))}
      className="flex cursor-pointer items-center justify-center px-2.5 text-stone-600 hover:bg-stone-100 disabled:cursor-default disabled:opacity-40"
    >
      <Minus size={14} aria-hidden="true" />
    </button>
    <input
      name="copias"
      type="text"
      inputMode="numeric"
      readOnly
      value={copias}
      aria-label="Cantidad de copias"
      className="w-10 border-x border-stone-200 py-1.5 text-center text-sm font-medium text-stone-900 focus:outline-none"
    />
    <button
      type="button"
      aria-label="Aumentar copias"
      disabled={copias >= 50}
      onClick={() => setCopias((c) => Math.min(50, c + 1))}
      className="flex cursor-pointer items-center justify-center px-2.5 text-stone-600 hover:bg-stone-100 disabled:cursor-default disabled:opacity-40"
    >
      <Plus size={14} aria-hidden="true" />
    </button>
  </div>
</div>
          <button className="cursor-pointer rounded-lg bg-emerald-900 px-4 py-2 font-semibold text-white hover:bg-emerald-800">
            Agregar
          </button>
        </form>
      )}

      {eligiendo && !libro.registrado && (
        <ModalAgregarLibro
          titulo={libro.titulo}
          ocupado={guardando}
          onConfirmar={agregar}
          onCerrar={() => setEligiendo(false)}
        />
      )}
    </li>
  )
}