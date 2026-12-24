import type { ReactNode } from 'react'

export interface Columna<T> {
  titulo: string
  celda: (fila: T) => ReactNode
}

interface Props<T> {
  columnas: Columna<T>[]
  filas: T[]
  vacio?: string
}

export function Tabla<T extends { id: number }>({ columnas, filas, vacio = 'No hay registros.' }: Props<T>) {
  if (filas.length === 0) return <p className="mt-8 text-stone-500">{vacio}</p>

  return (
    <>
      {/* Vista de tarjetas en móvil */}
      <div className="mt-6 space-y-3 md:hidden">
        {filas.map((fila) => (
          <div
            key={fila.id}
            className="divide-y divide-stone-100 rounded-xl border border-stone-200 bg-white px-4 py-1 text-sm"
          >
            {columnas.map((c) => (
              <div key={c.titulo} className="flex items-center justify-between gap-4 py-2.5">
                <span className="font-medium text-stone-500">{c.titulo}</span>
                <span className="text-right text-stone-900">{c.celda(fila)}</span>
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Vista de tabla en escritorio */}
      <div className="mt-6 hidden overflow-x-auto rounded-xl border border-stone-200 bg-white md:block">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead className="bg-stone-100 text-stone-600">
            <tr>
              {columnas.map((c) => (
                <th key={c.titulo} className="px-4 py-3">{c.titulo}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {filas.map((fila) => (
              <tr key={fila.id}>
                {columnas.map((c) => (
                  <td key={c.titulo} className="px-4 py-3">{c.celda(fila)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}