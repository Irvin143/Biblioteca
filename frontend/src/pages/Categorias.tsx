import { Plus, Search, Pencil, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { eliminarCategoria, listarCategorias } from '../api/categorias'
import { errorDeApi } from '../api/openlibrary'
import { EsqueletoTabla } from '../components/EsqueletoTabla'
import { ModalCategoria } from '../components/ModalCategoria'
import { ModalConfirmar } from '../components/ModalConfirmar'
import { Paginacion } from '../components/Paginacion'
import { Tabla } from '../components/Tabla'
import { useToast } from '../context/toast'
import type { Categoria } from '../types/libro'
import { normalizar } from '../utils/texto'

const POR_PAGINA = 10

export default function Categorias() {
  const toast = useToast()
  const [categorias, setCategorias] = useState<Categoria[]>()
  const [texto, setTexto] = useState('')
  const [pagina, setPagina] = useState(1)
  // null: modal cerrado, 'nueva': crear, una categoría: editar
  const [modal, setModal] = useState<Categoria | 'nueva' | null>(null)
  const [porEliminar, setPorEliminar] = useState<Categoria>()
  const [eliminando, setEliminando] = useState(false)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    listarCategorias().then(setCategorias).catch((e) => toast.error(errorDeApi(e)))
  }, [version, toast])

  const buscado = normalizar(texto.trim())
  const filtradas = categorias?.filter((c) => normalizar(c.nombre).includes(buscado))
  const paginas = Math.ceil((filtradas?.length ?? 0) / POR_PAGINA)
  const actual = Math.min(pagina, Math.max(paginas, 1))

  async function eliminar() {
    if (!porEliminar) return
    setEliminando(true)
    try {
      await eliminarCategoria(porEliminar.id)
      toast.exito('Categoría eliminada.')
      setVersion((v) => v + 1)
    } catch (e) {
      toast.error(errorDeApi(e))
    } finally {
      setEliminando(false)
      setPorEliminar(undefined)
    }
  }

  return (
    <>
      <h1 className="font-serif text-3xl font-semibold text-stone-900">Categorías</h1>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <label className="relative min-w-[220px] flex-1">
          <span className="sr-only">Buscar categoría</span>
          <Search size={18} className="absolute top-1/2 left-3 -translate-y-1/2 text-stone-400" aria-hidden="true" />
          <input
            type="search"
            value={texto}
            onChange={(e) => {
              setTexto(e.target.value)
              setPagina(1)
            }}
            placeholder="Buscar categoría"
            className="w-full rounded-lg border border-stone-300 bg-white py-2.5 pr-3 pl-10 focus:border-emerald-700 focus:ring-3 focus:ring-emerald-700/15 focus:outline-none"
          />
        </label>
        <button
          type="button"
          onClick={() => setModal('nueva')}
          className="flex shrink-0 cursor-pointer items-center gap-2 rounded-lg bg-emerald-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
        >
          <Plus size={18} aria-hidden="true" /> Nueva categoría
        </button>
      </div>

      {filtradas ? (
        <Tabla
          filas={filtradas.slice((actual - 1) * POR_PAGINA, actual * POR_PAGINA)}
          vacio={buscado ? 'No encontramos categorías con esa búsqueda.' : 'No hay categorías.'}
          columnas={[
            { titulo: 'Nombre', celda: (c) => c.nombre },
            { titulo: 'Libros', celda: (c) => c.libros },
            {
              titulo: 'Acciones',
              celda: (c) => (
                <span className="inline-flex gap-4">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setModal(c)}
                      aria-label="Editar"
                      title="Editar"
                      className="cursor-pointer rounded-lg border border-emerald-200 p-1.5 text-emerald-800 hover:bg-emerald-50"
                    >
                      <Pencil size={16} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPorEliminar(c)}
                      aria-label="Eliminar"
                      title="Eliminar"
                      className="cursor-pointer rounded-lg border border-red-200 p-1.5 text-red-700 hover:bg-red-50"
                    >
                      <Trash2 size={16} aria-hidden="true" />
                    </button>
                  </div>
                </span>
              ),
            },
          ]}
        />
      ) : (
        <EsqueletoTabla columnas={3} />
      )}

      <Paginacion pagina={actual} paginas={paginas} onCambiar={setPagina} />

      {modal && (
        <ModalCategoria
          categoria={modal === 'nueva' ? undefined : modal}
          onCerrar={() => setModal(null)}
          onGuardado={() => setVersion((v) => v + 1)}
        />
      )}

      <ModalConfirmar
        abierto={Boolean(porEliminar)}
        titulo="¿Eliminar categoría?"
        mensaje={porEliminar ? `"${porEliminar.nombre}" se eliminará. Sus libros (${porEliminar.libros}) no se borran, solo quedan sin categoría.` : ''}
        textoConfirmar={eliminando ? 'Eliminando…' : 'Sí, eliminar'}
        ocupado={eliminando}
        onConfirmar={eliminar}
        onCancelar={() => setPorEliminar(undefined)}
      />
    </>
  )
}
