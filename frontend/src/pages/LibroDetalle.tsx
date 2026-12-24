import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { actualizarLibro, agregarEjemplar, cambiarEstadoEjemplar, obtenerLibro } from '../api/libros'
import { errorDeApi } from '../api/openlibrary'
import { ModalConfirmar } from '../components/ModalConfirmar'
import { Tabla } from '../components/Tabla'
import { useToast } from '../context/toast'
import type { Ejemplar, LibroDetallado } from '../types/libro'

const CAMPO = 'mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2'
const BOTON = 'cursor-pointer rounded-lg bg-emerald-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:cursor-wait disabled:opacity-60'

export default function LibroDetalle() {
  const { id = '' } = useParams()
  const toast = useToast()
  const [libro, setLibro] = useState<LibroDetallado>()
  const [error, setError] = useState('')
  const [ocupado, setOcupado] = useState(false)
  const [porBaja, setPorBaja] = useState<Ejemplar>()

  const cargar = useCallback(
    () => obtenerLibro(id).then(setLibro).catch((e) => setError(errorDeApi(e))),
    [id],
  )

  useEffect(() => {
    cargar()
  }, [cargar])

  async function ejecutar(accion: () => Promise<void>, mensaje: string) {
    setOcupado(true)
    try {
      await accion()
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
        actualizarLibro(libro!.id, {
          titulo: texto('titulo'),
          autores: texto('autores'),
          anioPublicacion: texto('anio') ? Number(texto('anio')) : null,
          isbn: texto('isbn').replace(/[-\s]/g, '').toUpperCase() || null,
        }),
      'Libro actualizado.',
    )
  }

  if (error) return <p role="alert" className="text-red-700">{error}</p>
  if (!libro) return <p role="status" className="text-stone-500">Cargando…</p>

  return (
    <>
      <Link to="/catalogo" className="text-sm font-medium text-emerald-800 hover:underline">
        ← Volver al catálogo
      </Link>
      <h1 className="mt-2 font-serif text-3xl font-semibold text-stone-900">{libro.titulo}</h1>

      <form onSubmit={guardar} className="mt-6 grid max-w-3xl gap-4 rounded-xl border border-stone-200 bg-white p-4 text-sm text-stone-600 sm:grid-cols-2">
        <label>
          Título
          <input name="titulo" required maxLength={300} defaultValue={libro.titulo} className={CAMPO} />
        </label>
        <label>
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
        <button disabled={ocupado} className={`${BOTON} sm:col-span-2 sm:justify-self-start`}>
          Guardar cambios
        </button>
      </form>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-serif text-xl font-semibold text-stone-900">
          Ejemplares ({libro.disponibles} de {libro.total} disponibles)
        </h2>
        <button type="button" disabled={ocupado} onClick={() => ejecutar(() => agregarEjemplar(libro.id), 'Ejemplar agregado.')} className={BOTON}>
          Agregar ejemplar
        </button>
      </div>

      <Tabla
        filas={libro.ejemplares}
        vacio="Este libro no tiene ejemplares."
        columnas={[
          { titulo: 'Código', celda: (e) => e.codigoInventario },
          { titulo: 'Estado', celda: (e) => <span className="capitalize">{e.estado}</span> },
          {
            titulo: 'Acciones',
            celda: (e) =>
              e.estado === 'disponible' ? (
                <button type="button" onClick={() => setPorBaja(e)} className="cursor-pointer font-medium text-red-700 hover:underline">
                  Dar de baja
                </button>
              ) : e.estado === 'baja' ? (
                <button type="button" disabled={ocupado} onClick={() => ejecutar(() => cambiarEstadoEjemplar(e.id, 'disponible'), 'Ejemplar reactivado.')} className="cursor-pointer font-medium text-emerald-800 hover:underline">
                  Reactivar
                </button>
              ) : (
                <span className="text-stone-400">En préstamo</span>
              ),
          },
        ]}
      />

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