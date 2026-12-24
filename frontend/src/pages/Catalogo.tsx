import { Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import { listarCategorias } from '../api/categorias'
import { listarLibros } from '../api/libros'
import { ModalEditar } from '../components/ModalEditar'
import { Paginacion } from '../components/Paginacion'
import { TarjetaLibro } from '../components/TarjetaLibro'
import type { Categoria, PaginaLibros } from '../types/libro'
import { EsqueletoCatalogo } from '../components/EsqueletoTarjetaLibro'

export default function Catalogo() {
  const [texto, setTexto] = useState('')
  const [q, setQ] = useState('')
  const [soloDisponibles, setSoloDisponibles] = useState(false)
  const [pagina, setPagina] = useState(1)
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [categoriaId, setCategoriaId] = useState<number>()
  const [intento, setIntento] = useState(0)
  const [editando, setEditando] = useState<number>()
  const [respuesta, setRespuesta] = useState<{ clave: string; datos?: PaginaLibros }>()

  // Espera a que el usuario deje de escribir antes de buscar
  useEffect(() => {
    const espera = setTimeout(() => {
      setQ(texto.trim())
      setPagina(1)
    }, 400)
    return () => clearTimeout(espera)
  }, [texto])

  // Si fallan, el catálogo sigue funcionando sin ese filtro
  useEffect(() => {
    listarCategorias().then(setCategorias).catch(() => {})
  }, [])

  const clave = JSON.stringify([q, soloDisponibles, categoriaId, pagina, intento])

  useEffect(() => {
    // Cancela la petición anterior para que no llegue una respuesta vieja
    const control = new AbortController()
    listarLibros({ q: q || undefined, disponible: soloDisponibles || undefined, categoriaId, pagina }, control.signal)
      .then((datos) => setRespuesta({ clave, datos }))
      .catch(() => {
        if (!control.signal.aborted) setRespuesta({ clave })
      })
    return () => control.abort()
  }, [q, soloDisponibles, categoriaId, pagina, clave])

  const cargando = respuesta?.clave !== clave
  const datos = respuesta?.datos

  return (
    <>
      <h1 className="font-serif text-3xl font-semibold text-stone-900">Catálogo</h1>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <label className="relative block w-full max-w-md">
          <span className="sr-only">Buscar por título o autor</span>
          <Search size={18} className="absolute top-1/2 left-3 -translate-y-1/2 text-stone-400" aria-hidden="true" />
          <input
            type="search"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            maxLength={100}
            placeholder="Buscar por título o autor"
            className="w-full rounded-lg border border-stone-300 bg-white py-2.5 pr-3 pl-10 focus:border-emerald-700 focus:ring-3 focus:ring-emerald-700/15 focus:outline-none"
          />
        </label>
        <select
          aria-label="Filtrar por categoría"
          value={categoriaId ?? ''}
          onChange={(e) => {
            setCategoriaId(Number(e.target.value) || undefined)
            setPagina(1)
          }}
          className="rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm"
        >
          <option value="">Todas las categorías</option>
          {categorias.map((c) => (
            <option key={c.id} value={c.id}>{c.nombre}</option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-sm text-stone-600">
          <input
            type="checkbox"
            checked={soloDisponibles}
            onChange={(e) => {
              setSoloDisponibles(e.target.checked)
              setPagina(1)
            }}
            className="size-4 accent-emerald-800"
          />
          Solo disponibles
        </label>
      </div>

      {cargando ? (
        <EsqueletoCatalogo cantidad={10} />
      ) : !datos ? (
        <div role="alert" className="mt-10 text-red-700">
          No pudimos cargar el catálogo.{' '}
          <button type="button" onClick={() => setIntento((n) => n + 1)} className="cursor-pointer font-semibold underline">
            Reintentar
          </button>
        </div>
      ) : datos.libros.length === 0 ? (
        <p className="mt-10 text-stone-500">No encontramos libros con esos filtros.</p>
      ) : (
        <>
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
            {datos.libros.map((libro) => (
              <TarjetaLibro
                key={libro.id}
                libro={libro}
                onEditar={() => setEditando(libro.id)}
              />
            ))}
          </div>

          <Paginacion pagina={pagina} paginas={datos.paginas} onCambiar={setPagina} />
        </>
      )}

      {editando && (
        <ModalEditar
          id={editando}
          onCerrar={(huboCambios) => {
            setEditando(undefined)
            if (huboCambios) setIntento((n) => n + 1)
          }}
        />
      )}
    </>
  )
}