import { Plus } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { listarCategorias } from '../api/categorias'
import { actualizarLibro, agregarEjemplar, cambiarEstadoEjemplar, obtenerLibro } from '../api/libros'
import { errorDeApi } from '../api/openlibrary'
import { useToast } from '../context/toast'
import type { Categoria, Ejemplar, LibroDetallado } from '../types/libro'
import { Modal } from './Modal'
import { ModalConfirmar } from './ModalConfirmar'

const CAMPO = 'mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-stone-900 focus:border-emerald-700 focus:ring-3 focus:ring-emerald-700/15 focus:outline-none'

const ESTADOS = {
  disponible: 'bg-emerald-100 text-emerald-800',
  prestado: 'bg-amber-100 text-amber-800',
  baja: 'bg-stone-200 text-stone-600',
}

interface Props {
  id: number
  // Indica si hubo cambios, para que el catálogo se actualice
  onCerrar: (huboCambios: boolean) => void
}

export function ModalEditar({ id, onCerrar }: Props) {
  const toast = useToast()
  const huboCambios = useRef(false)
  const [libro, setLibro] = useState<LibroDetallado>()
  const [categorias, setCategorias] = useState<Categoria[]>()
  const [error, setError] = useState('')
  const [ocupado, setOcupado] = useState(false)
  const [porBaja, setPorBaja] = useState<Ejemplar>()

  const cargar = useCallback(
    () => obtenerLibro(String(id)).then(setLibro).catch((e) => setError(errorDeApi(e))),
    [id],
  )

  useEffect(() => {
    cargar()
  }, [cargar])

  useEffect(() => {
    listarCategorias().then(setCategorias).catch((e) => setError(errorDeApi(e)))
  }, [])

  async function ejecutar(accion: () => Promise<void>, mensaje: string) {
    setOcupado(true)
    try {
      await accion()
      huboCambios.current = true
      await cargar()
      toast.exito(mensaje)
    } catch (e) {
      toast.error(errorDeApi(e))
    } finally {
      setOcupado(false)
      setPorBaja(undefined)
    }
  }

  function guardar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const datos = new FormData(evento.currentTarget)
    const texto = (campo: string) => String(datos.get(campo)).trim()

    ejecutar(
      () =>
        actualizarLibro(id, {
          titulo: texto('titulo'),
          autores: texto('autores'),
          anioPublicacion: texto('anio') ? Number(texto('anio')) : null,
          isbn: texto('isbn').replace(/[-\s]/g, '').toUpperCase() || null,
          categoriaId: Number(texto('categoria')) || null,
        }),
      'Libro actualizado.',
    )
  }

  return (
    <>
      <Modal etiqueta="Editar libro" onCerrar={() => onCerrar(huboCambios.current)}>
        <header className="border-b border-stone-100 px-6 py-5">
          <h2 className="font-serif text-2xl font-semibold text-stone-900">Editar libro</h2>
        </header>

        {error ? (
          <p role="alert" className="p-6 text-red-700">{error}</p>
        ) : !libro || !categorias ? (
          <p role="status" className="p-6 text-stone-500">Cargando…</p>
        ) : (
          <>
            <form onSubmit={guardar} className="grid gap-4 p-6 text-sm font-medium sm:grid-cols-2">
              <label className="sm:col-span-2">
                Título
                <input name="titulo" required maxLength={300} defaultValue={libro.titulo} className={CAMPO} />
              </label>
              <label className="sm:col-span-2">
                Autores
                <input name="autores" required maxLength={500} defaultValue={libro.autores} className={CAMPO} />
              </label>
              <label>
                Año de publicación
                <input name="anio" type="number" max={2100} defaultValue={libro.anioPublicacion ?? ''} className={CAMPO} />
              </label>
              <label>
                ISBN
                <input name="isbn" maxLength={17} defaultValue={libro.isbn ?? ''} className={CAMPO} />
              </label>
              <label className="sm:col-span-2">
                Categoría
                <select name="categoria" defaultValue={libro.categoria?.id ?? ''} className={`${CAMPO} bg-white`}>
                  <option value="">Sin categoría</option>
                  {categorias.map((c) => (
                    <option key={c.id} value={c.id}>{c.nombre}</option>
                  ))}
                </select>
              </label>
              <button disabled={ocupado} className="cursor-pointer rounded-lg bg-emerald-900 px-5 py-2.5 font-semibold text-white hover:bg-emerald-800 disabled:cursor-wait disabled:opacity-60 sm:col-span-2 sm:justify-self-end">
                Guardar cambios
              </button>
            </form>

            <section className="border-t border-stone-100 bg-stone-50 p-6">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-semibold text-stone-900">Ejemplares</h3>
                <button type="button" disabled={ocupado} onClick={() => ejecutar(() => agregarEjemplar(id), 'Ejemplar agregado.')} className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-emerald-800 px-3 py-1.5 text-sm font-medium text-emerald-800 hover:bg-emerald-50">
                  <Plus size={16} aria-hidden="true" /> Agregar
                </button>
              </div>

              <ul className="mt-3 divide-y divide-stone-100 rounded-xl border border-stone-200 bg-white text-sm">
                {libro.ejemplares.map((e) => (
                  <li key={e.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                    <span className="flex-1 font-mono text-xs">{e.codigoInventario}</span>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${ESTADOS[e.estado]}`}>{e.estado}</span>
                    <span className="w-24 text-right">
                      {e.estado === 'disponible' && (
                        <button type="button" onClick={() => setPorBaja(e)} className="cursor-pointer font-medium text-red-700 hover:underline">
                          Dar de baja
                        </button>
                      )}
                      {e.estado === 'baja' && (
                        <button type="button" disabled={ocupado} onClick={() => ejecutar(() => cambiarEstadoEjemplar(e.id, 'disponible'), 'Ejemplar reactivado.')} className="cursor-pointer font-medium text-emerald-800 hover:underline">
                          Reactivar
                        </button>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          </>
        )}
      </Modal>

      {/* Fuera del otro modal para que su cierre no cierre también la edición */}
      <ModalConfirmar
        abierto={Boolean(porBaja)}
        titulo="¿Dar de baja el ejemplar?"
        mensaje={`El ejemplar ${porBaja?.codigoInventario ?? ''} ya no se podrá prestar.`}
        textoConfirmar="Sí, dar de baja"
        ocupado={ocupado}
        onConfirmar={() => ejecutar(() => cambiarEstadoEjemplar(porBaja!.id, 'baja'), 'Ejemplar dado de baja.')}
        onCancelar={() => setPorBaja(undefined)}
      />
    </>
  )
}