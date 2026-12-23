import type { Prestamo } from '../types/prestamo'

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
  if (prestamos.length === 0) return <p className="mt-8 text-stone-500">No hay préstamos.</p>

  return (
    <div className="mt-6 overflow-x-auto rounded-xl border border-stone-200 bg-white">
      <table className="w-full text-left text-sm whitespace-nowrap">
        <thead className="bg-stone-100 text-stone-600">
          <tr>
            {conAlumno && <th className="px-4 py-3">Alumno</th>}
            <th className="px-4 py-3">Libro</th>
            <th className="px-4 py-3">Préstamo</th>
            <th className="px-4 py-3">Fecha límite</th>
            <th className="px-4 py-3">Devolución</th>
            <th className="px-4 py-3">Estado</th>
            {onDevolver && <th className="px-4 py-3"><span className="sr-only">Acciones</span></th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-100">
          {prestamos.map((p) => (
            <tr key={p.id}>
              {conAlumno && <td className="px-4 py-3 font-medium text-stone-900">{p.alumno}</td>}
              <td className="px-4 py-3">
                {p.libro}
                <span className="block text-xs text-stone-400">{p.codigo}</span>
              </td>
              <td className="px-4 py-3">{fecha(p.fechaPrestamo)}</td>
              <td className="px-4 py-3">{fecha(p.fechaLimite)}</td>
              <td className="px-4 py-3">{fecha(p.fechaDevolucion)}</td>
              <td className="px-4 py-3">
                <span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${COLORES[p.estado]}`}>
                  {p.estado}
                </span>
              </td>
              {onDevolver && (
                <td className="px-4 py-3 text-right">
                  {p.estado !== 'devuelto' && (
                    <button type="button" onClick={() => onDevolver(p)} className="cursor-pointer rounded-lg border border-emerald-800 px-3 py-1.5 font-medium text-emerald-800 hover:bg-emerald-50">
                      Devolver
                    </button>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}