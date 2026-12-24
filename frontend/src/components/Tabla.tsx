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
    <div className="mt-6 overflow-x-auto rounded-xl border border-stone-200 bg-white">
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
  )
}