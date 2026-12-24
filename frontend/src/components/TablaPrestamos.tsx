import type { Prestamo } from '../types/prestamo'
import { dias, pesos } from '../utils/dinero'
import { Tabla, type Columna } from './Tabla'

const COLORES = {
  activo: 'bg-emerald-100 text-emerald-800',
  vencido: 'bg-red-100 text-red-700',
  devuelto: 'bg-stone-200 text-stone-600',
}

// 2026-12-23 -> 23/12/2026, sin convertir zonas horarias
const fecha = (valor: string | null) => (valor ? valor.split('-').reverse().join('/') : '—')

interface Props {
  prestamos: Prestamo[]
  conAlumno?: boolean
  onDevolver?: (prestamo: Prestamo) => void
}

export function TablaPrestamos({ prestamos, conAlumno, onDevolver }: Props) {
  const columnas: Columna<Prestamo>[] = [
    {
      titulo: 'Libro',
      celda: (p) => (
        <>
          {p.libro}
          <span className="block text-xs text-stone-400">{p.codigo}</span>
        </>
      ),
    },
    { titulo: 'Préstamo', celda: (p) => fecha(p.fechaPrestamo) },
    { titulo: 'Fecha límite', celda: (p) => fecha(p.fechaLimite) },
    { titulo: 'Devolución', celda: (p) => fecha(p.fechaDevolucion) },
    {
      titulo: 'Estado',
      celda: (p) => (
        <span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${COLORES[p.estado]}`}>
          {p.estado}
        </span>
      ),
    },
    {
      titulo: 'Retraso y multa',
      celda: (p) =>
        p.diasRetraso > 0 ? (
          <>
            <span className="font-semibold text-red-700">{pesos(p.multa)}</span>
            <span className="block text-xs text-stone-500">{dias(p.diasRetraso)}</span>
          </>
        ) : (
          '—'
        ),
    },
  ]

  if (conAlumno) columnas.unshift({ titulo: 'Alumno', celda: (p) => p.alumno })
  if (onDevolver) {
    columnas.push({
      titulo: 'Acciones',
      celda: (p) =>
        p.estado !== 'devuelto' && (
          <button type="button" onClick={() => onDevolver(p)} className="cursor-pointer rounded-lg border border-emerald-800 px-3 py-1.5 font-medium text-emerald-800 hover:bg-emerald-50">
            Devolver
          </button>
        ),
    })
  }

  return <Tabla columnas={columnas} filas={prestamos} vacio="No hay préstamos." />
}