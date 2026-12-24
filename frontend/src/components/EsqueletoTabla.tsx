interface EsqueletoProps {
  columnas: number
  filas?: number
}

export function EsqueletoTabla({ columnas, filas = 5 }: EsqueletoProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Cargando registros"
      className="mt-6 overflow-x-auto rounded-xl border border-stone-200 bg-white"
    >
      <span className="sr-only">Cargando…</span>
      <table className="w-full text-left text-sm whitespace-nowrap">
        <thead className="bg-stone-100">
          <tr>
            {Array.from({ length: columnas }, (_, i) => (
              <th key={i} className="px-4 py-3">
                <div className="h-4 w-24 animate-pulse rounded bg-stone-200 motion-reduce:animate-none" />
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-100">
          {Array.from({ length: filas }, (_, filaIdx) => (
            <tr key={filaIdx}>
              {Array.from({ length: columnas }, (_, colIdx) => (
                <td key={colIdx} className="px-4 py-3">
                  <div
                    className={`h-4 animate-pulse rounded bg-stone-200/80 motion-reduce:animate-none ${
                      colIdx === 0 ? 'w-32' : colIdx === columnas - 1 ? 'w-20' : 'w-28'
                    }`}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}