import { Plus, Search,Pencil } from 'lucide-react'
import { useEffect, useState } from 'react'
import { errorDeApi } from '../api/openlibrary'
import { listarAlumnos } from '../api/prestamos'
import { ModalAlumno } from '../components/ModalAlumno'
import { Paginacion } from '../components/Paginacion'
import { Tabla } from '../components/Tabla'
import { useToast } from '../context/toast'
import type { Alumno } from '../types/prestamo'
import { normalizar } from '../utils/texto'
import { EsqueletoTabla } from '../components/EsqueletoTabla'

const POR_PAGINA = 10

export default function Alumnos() {
  const toast = useToast()
  const [alumnos, setAlumnos] = useState<Alumno[]>()
  const [texto, setTexto] = useState('')
  const [pagina, setPagina] = useState(1)
  // null: modal cerrado, 'nuevo': registrar, un alumno: editar
  const [modal, setModal] = useState<Alumno | 'nuevo' | null>(null)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    listarAlumnos().then(setAlumnos).catch((e) => toast.error(errorDeApi(e)))
  }, [version, toast])

  // La lista llega completa (sin paginar), por eso se puede filtrar aquí
  const buscado = normalizar(texto.trim())
  const filtrados = alumnos?.filter((a) => normalizar(`${a.nombre} ${a.email}`).includes(buscado))
  const paginas = Math.ceil((filtrados?.length ?? 0) / POR_PAGINA)
  const actual = Math.min(pagina, Math.max(paginas, 1))

  return (
    <>
      <h1 className="font-serif text-3xl font-semibold text-stone-900">Alumnos</h1>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <label className="relative min-w-[220px] flex-1">
            <span className="sr-only">Buscar por nombre o correo</span>
            <Search
            size={18}
            className="absolute top-1/2 left-3 -translate-y-1/2 text-stone-400"
            aria-hidden="true"
            />
            <input
            type="search"
            value={texto}
            onChange={(e) => {
              setTexto(e.target.value)
              setPagina(1)
            }}
            placeholder="Buscar por nombre o correo"
            className="w-full rounded-lg border border-stone-300 bg-white py-2.5 pr-3 pl-10 focus:border-emerald-700 focus:ring-3 focus:ring-emerald-700/15 focus:outline-none"
            />
        </label>
        <button
            type="button"
            onClick={() => setModal('nuevo')}
            className="flex shrink-0 cursor-pointer items-center gap-2 rounded-lg bg-emerald-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
        >
            <Plus size={18} aria-hidden="true" /> Nuevo alumno
        </button>
        </div>

      {filtrados ? (
        <Tabla
          filas={filtrados.slice((actual - 1) * POR_PAGINA, actual * POR_PAGINA)}
          vacio={buscado ? 'No encontramos alumnos con esa búsqueda.' : 'No hay alumnos.'}
          columnas={[
            { titulo: 'Nombre', celda: (a) => a.nombre },
            { titulo: 'Correo', celda: (a) => a.email },
            {
              titulo: 'Acciones',
              celda: (a) => (
                <button
                    type="button"
                    onClick={() => setModal(a)}
                    aria-label="Editar"
                    title="Editar"
                    className="cursor-pointer rounded-lg border border-emerald-200 p-1.5 text-emerald-800 hover:bg-emerald-50"
                    >
                    <Pencil size={16} aria-hidden="true" />
                </button>
              ),
            },
          ]}
        />
      ) : (
        <EsqueletoTabla columnas={6} filas={5} />
      )}

      <Paginacion pagina={actual} paginas={paginas} onCambiar={setPagina} />

      {modal && (
        <ModalAlumno
          alumno={modal === 'nuevo' ? undefined : modal}
          onCerrar={() => setModal(null)}
          onGuardado={() => setVersion((v) => v + 1)}
        />
      )}
    </>
  )
}