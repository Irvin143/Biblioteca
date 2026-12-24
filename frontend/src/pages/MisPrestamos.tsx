import { Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import { errorDeApi } from '../api/openlibrary'
import { misPrestamos } from '../api/prestamos'
import { TablaPrestamos } from '../components/TablaPrestamos'
import type { EstadoPrestamo, Prestamo } from '../types/prestamo'
import { pesos } from '../utils/dinero'
import { normalizar } from '../utils/texto'
import { EsqueletoTabla } from '../components/EsqueletoTabla'

const FILTROS: { valor?: EstadoPrestamo; nombre: string }[] = [
  { nombre: 'Todos' },
  { valor: 'activo', nombre: 'Activos' },
  { valor: 'vencido', nombre: 'Vencidos' },
  { valor: 'devuelto', nombre: 'Devueltos' },
]

export default function MisPrestamos() {
  const [prestamos, setPrestamos] = useState<Prestamo[]>()
  const [error, setError] = useState('')
  const [texto, setTexto] = useState('')
  const [estado, setEstado] = useState<EstadoPrestamo>()

  useEffect(() => {
    misPrestamos().then(setPrestamos).catch((e) => setError(errorDeApi(e)))
  }, [])

  // La lista llega completa (sin paginar), por eso se puede filtrar aquí
  const buscado = normalizar(texto.trim())
  const filtrados = prestamos?.filter(
    (p) => (!estado || p.estado === estado) && normalizar(p.libro).includes(buscado),
  )

  const vencidos = prestamos?.filter((p) => p.estado === 'vencido') ?? []
  const multaPendiente = vencidos.reduce((total, p) => total + p.multa, 0)

  return (
    <>
      <h1 className="font-serif text-3xl font-semibold text-stone-900">Mis préstamos</h1>

      {vencidos.length > 0 && (
        <p role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          Tienes {vencidos.length === 1 ? '1 préstamo vencido' : `${vencidos.length} préstamos vencidos`}. Multa acumulada:{' '}
          <strong>{pesos(multaPendiente)}</strong>. {vencidos.length === 1 ? 'Devuélvelo' : 'Devuélvelos'} en la biblioteca.
        </p>
      )}

      <label className="relative mt-6 block w-full max-w-md">
        <span className="sr-only">Buscar por libro</span>
        <Search size={18} className="absolute top-1/2 left-3 -translate-y-1/2 text-stone-400" aria-hidden="true" />
        <input
          type="search"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Buscar por libro"
          className="w-full rounded-lg border border-stone-300 bg-white py-2.5 pr-3 pl-10 focus:border-emerald-700 focus:ring-3 focus:ring-emerald-700/15 focus:outline-none"
        />
      </label>

      <div className="mt-4 flex flex-wrap gap-2">
        {FILTROS.map((f) => (
          <button
            key={f.nombre}
            type="button"
            aria-pressed={estado === f.valor}
            onClick={() => setEstado(f.valor)}
            className="cursor-pointer rounded-full border border-stone-300 px-4 py-1.5 text-sm font-medium aria-pressed:border-emerald-900 aria-pressed:bg-emerald-900 aria-pressed:text-white"
          >
            {f.nombre}
          </button>
        ))}
      </div>

      {error ? (
        <p role="alert" className="mt-8 text-red-700">{error}</p>
      ) : filtrados ? (
        <TablaPrestamos prestamos={filtrados} />
      ) : (
        <EsqueletoTabla columnas={6} filas={5} />
      )}
    </>
  )
}