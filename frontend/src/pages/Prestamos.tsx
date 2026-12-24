import { Download, Loader2, Plus, Search } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { errorDeApi } from '../api/openlibrary'
import { devolverPrestamo, exportarPrestamos, listarPrestamos } from '../api/prestamos'
import { ModalConfirmar } from '../components/ModalConfirmar'
import { ModalPrestamo } from '../components/ModalPrestamo'
import { Paginacion } from '../components/Paginacion'
import { TablaPrestamos } from '../components/TablaPrestamos'
import { useToast } from '../context/toast'
import { dias, pesos } from '../utils/dinero'
import type { EstadoPrestamo, PaginaPrestamos, Prestamo } from '../types/prestamo'
import { EsqueletoTabla } from '../components/EsqueletoTabla'

const FILTROS: { valor?: EstadoPrestamo; nombre: string }[] = [
  { nombre: 'Todos' },
  { valor: 'activo', nombre: 'Activos' },
  { valor: 'vencido', nombre: 'Vencidos' },
  { valor: 'devuelto', nombre: 'Devueltos' },
]

export default function Prestamos() {
  const toast = useToast()
  const [estado, setEstado] = useState<EstadoPrestamo>()
  const [texto, setTexto] = useState('')
  const [q, setQ] = useState('')
  const [pagina, setPagina] = useState(1)
  const [creando, setCreando] = useState(false)
  const [datos, setDatos] = useState<PaginaPrestamos>()
  const [porDevolver, setPorDevolver] = useState<Prestamo>()
  const [devolviendo, setDevolviendo] = useState(false)
  const [exportando, setExportando] = useState(false)
  const [version, setVersion] = useState(0)

  const recargar = useCallback(() => setVersion((v) => v + 1), [])

  // Espera a que el usuario deje de escribir antes de buscar
useEffect(() => {
  const espera = setTimeout(() => setQ(texto.trim()), 400)
  return () => clearTimeout(espera)
}, [texto])

  useEffect(() => {
    let vigente = true
    listarPrestamos(estado, q, pagina)
      .then((d) => {
        if (!vigente) return
        setDatos(d)
        // Si la página quedó vacía (p. ej. tras una devolución), vuelve a la última
        if (d.paginas > 0 && pagina > d.paginas) setPagina(d.paginas)
      })
      .catch((e) => vigente && toast.error(errorDeApi(e)))
    return () => {
      vigente = false
    }
  }, [estado, q, pagina, version, toast])

  async function exportar() {
    if (exportando) return
    setExportando(true)
    try {
      await exportarPrestamos(estado, q)
      toast.exito('Exportación CSV lista.')
    } catch {
      toast.error('No pudimos exportar los préstamos.')
    } finally {
      setExportando(false)
    }
  }

  async function devolver() {
    if (!porDevolver) return
    setDevolviendo(true)
    try {
      await devolverPrestamo(porDevolver.id)
      toast.exito('Devolución registrada.')
      recargar()
    } catch (e) {
      toast.error(errorDeApi(e))
    } finally {
      setDevolviendo(false)
      setPorDevolver(undefined)
    }
  }

  return (
    <>
      <h1 className="font-serif text-3xl font-semibold text-stone-900">Préstamos</h1>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <label className="relative min-w-[220px] flex-1">
          <span className="sr-only">Buscar por alumno o libro</span>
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
            maxLength={100}
            placeholder="Buscar por alumno o libro"
            className="w-full rounded-lg border border-stone-300 bg-white py-2.5 pr-3 pl-10 focus:border-emerald-700 focus:ring-3 focus:ring-emerald-700/15 focus:outline-none"
          />
        </label>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={exportar}
            disabled={exportando}
            aria-busy={exportando}
            className="flex cursor-pointer items-center gap-2 rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold hover:bg-stone-50 disabled:cursor-wait disabled:opacity-60"
          >
            {exportando ? (
              <>
                <Loader2 size={18} className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
                <span>Exportando…</span>
              </>
            ) : (
              <>
                <Download size={18} aria-hidden="true" />
                <span>Exportar CSV</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => setCreando(true)}
            className="flex cursor-pointer items-center gap-2 rounded-lg bg-emerald-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            <Plus size={18} aria-hidden="true" /> Nuevo préstamo
          </button>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {FILTROS.map((f) => (
          <button
            key={f.nombre}
            type="button"
            aria-pressed={estado === f.valor}
            onClick={() => {
              setEstado(f.valor)
              setPagina(1)
            }}
            className="cursor-pointer rounded-full border border-stone-300 px-4 py-1.5 text-sm font-medium aria-pressed:border-emerald-900 aria-pressed:bg-emerald-900 aria-pressed:text-white"
          >
            {f.nombre}
          </button>
        ))}
      </div>

      {datos ? (
        <TablaPrestamos prestamos={datos.prestamos} conAlumno onDevolver={setPorDevolver} />
        ) : (
        <EsqueletoTabla columnas={6} filas={5} />
        )}

      {datos && <Paginacion pagina={pagina} paginas={datos.paginas} onCambiar={setPagina} />}

      {creando && <ModalPrestamo onCerrar={() => setCreando(false)} onCreado={recargar} />}

      <ModalConfirmar
        abierto={Boolean(porDevolver)}
        titulo="¿Registrar devolución?"
        mensaje={
          porDevolver
            ? `${porDevolver.alumno} devuelve "${porDevolver.libro}".` +
              (porDevolver.multa > 0
                ? ` Tiene ${dias(porDevolver.diasRetraso)} de retraso: multa de ${pesos(porDevolver.multa)}.`
                : '')
            : ''
        }
        textoConfirmar={devolviendo ? 'Guardando…' : 'Sí, devolver'}
        ocupado={devolviendo}
        onConfirmar={devolver}
        onCancelar={() => setPorDevolver(undefined)}
      />
    </>
  )
}