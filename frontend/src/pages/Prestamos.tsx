import { useCallback, useEffect, useState } from 'react'
import { errorDeApi } from '../api/openlibrary'
import { devolverPrestamo, listarPrestamos } from '../api/prestamos'
import { FormPrestamo } from '../components/FormPrestamo'
import { ModalConfirmar } from '../components/ModalConfirmar'
import { TablaPrestamos } from '../components/TablaPrestamos'
import { useToast } from '../context/toast'
import type { EstadoPrestamo, PaginaPrestamos, Prestamo } from '../types/prestamo'

const FILTROS: { valor?: EstadoPrestamo; nombre: string }[] = [
  { nombre: 'Todos' },
  { valor: 'activo', nombre: 'Activos' },
  { valor: 'vencido', nombre: 'Vencidos' },
  { valor: 'devuelto', nombre: 'Devueltos' },
]

export default function Prestamos() {
  const toast = useToast()
  const [estado, setEstado] = useState<EstadoPrestamo>()
  const [pagina, setPagina] = useState(1)
  const [datos, setDatos] = useState<PaginaPrestamos>()
  const [porDevolver, setPorDevolver] = useState<Prestamo>()
  const [devolviendo, setDevolviendo] = useState(false)
  const [version, setVersion] = useState(0)

  const recargar = useCallback(() => setVersion((v) => v + 1), [])

  useEffect(() => {
    let vigente = true
    listarPrestamos(estado, pagina)
      .then((d) => vigente && setDatos(d))
      .catch((e) => vigente && toast.error(errorDeApi(e)))
    return () => {
      vigente = false
    }
  }, [estado, pagina, version, toast])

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
      <FormPrestamo onCreado={recargar} />

      <div className="mt-8 flex flex-wrap gap-2">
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
        <p role="status" className="mt-8 text-stone-500">Cargando…</p>
      )}

      {datos && datos.paginas > 1 && (
        <nav aria-label="Páginas" className="mt-6 flex items-center justify-center gap-4 text-sm">
          <button type="button" disabled={pagina === 1} onClick={() => setPagina((p) => p - 1)} className="cursor-pointer disabled:opacity-40">Anterior</button>
          <span>{pagina} de {datos.paginas}</span>
          <button type="button" disabled={pagina >= datos.paginas} onClick={() => setPagina((p) => p + 1)} className="cursor-pointer disabled:opacity-40">Siguiente</button>
        </nav>
      )}

      <ModalConfirmar
        abierto={Boolean(porDevolver)}
        titulo="¿Registrar devolución?"
        mensaje={porDevolver ? `${porDevolver.alumno} devuelve "${porDevolver.libro}".` : ''}
        textoConfirmar={devolviendo ? 'Guardando…' : 'Sí, devolver'}
        ocupado={devolviendo}
        onConfirmar={devolver}
        onCancelar={() => setPorDevolver(undefined)}
      />
    </>
  )
}