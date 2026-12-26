import { AlertTriangle, BookCheck, BookOpen, Library } from 'lucide-react'
import { useEffect, useState } from 'react'
import { verResumen } from '../api/dashboard'
import { errorDeApi } from '../api/openlibrary'
import { useToast } from '../context/toast'
import type { Resumen } from '../types/dashboard'

const TOTALES = [
  { campo: 'libros', titulo: 'Libros en catálogo', Icono: Library },
  { campo: 'disponibles', titulo: 'Ejemplares disponibles', Icono: BookCheck },
  { campo: 'activos', titulo: 'Préstamos activos', Icono: BookOpen },
  { campo: 'vencidos', titulo: 'Préstamos vencidos', Icono: AlertTriangle },
] as const

const nombreMes = (mes: string) =>
  new Date(`${mes}-01T12:00:00`).toLocaleDateString('es-MX', { month: 'short', year: '2-digit' })

const cuantos = (n: number) => `${n} ${n === 1 ? 'préstamo' : 'préstamos'}`

export default function Dashboard() {
  const toast = useToast()
  const [resumen, setResumen] = useState<Resumen>()
  const [error, setError] = useState('')

  useEffect(() => {
    verResumen()
      .then(setResumen)
      .catch((e) => {
        setError(errorDeApi(e))
        toast.error(errorDeApi(e))
      })
  }, [toast])

  // La barra más larga ocupa el 100%; las demás son proporcionales
  const maximoLibro = Math.max(1, ...(resumen?.masPrestados.map((l) => l.prestamos) ?? []))
  const maximoMes = Math.max(1, ...(resumen?.porMes.map((m) => m.prestamos) ?? []))

  return (
    <>
      <h1 className="font-serif text-3xl font-semibold text-stone-900">Dashboard</h1>

      {error ? (
        <p className="mt-8 text-stone-500">{error}</p>
      ) : !resumen ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Cargando" role="status">
          {TOTALES.map(({ campo }) => (
            <div key={campo} className="h-28 animate-pulse rounded-xl bg-stone-200" />
          ))}
        </div>
      ) : (
        <>
          <dl className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {TOTALES.map(({ campo, titulo, Icono }) => {
              const alerta = campo === 'vencidos' && resumen.totales.vencidos > 0
              return (
                <div key={campo} className="rounded-xl border border-stone-200 bg-white p-5">
                  <dt className="flex items-center justify-between gap-3 text-sm text-stone-500">
                    {titulo}
                    <Icono size={20} className={alerta ? 'text-red-700' : 'text-emerald-800'} aria-hidden="true" />
                  </dt>
                  <dd className="mt-2 text-3xl font-semibold text-stone-900">{resumen.totales[campo]}</dd>
                </div>
              )
            })}
          </dl>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <section className="rounded-xl border border-stone-200 bg-white p-5">
              <h2 className="font-semibold text-stone-900">Libros más prestados</h2>
              {resumen.masPrestados.length === 0 ? (
                <p className="mt-4 text-sm text-stone-500">Todavía no hay préstamos.</p>
              ) : (
                <ol className="mt-4 space-y-4">
                  {resumen.masPrestados.map((libro) => (
                    <li key={libro.id} title={`${libro.titulo}: ${cuantos(libro.prestamos)}`}>
                      <div className="flex justify-between gap-4 text-sm">
                        <span className="truncate text-stone-700">{libro.titulo}</span>
                        <span className="shrink-0 font-semibold text-stone-900">{cuantos(libro.prestamos)}</span>
                      </div>
                      <div
                        className="mt-1.5 h-2.5 rounded-r bg-emerald-700"
                        style={{ width: `${(libro.prestamos / maximoLibro) * 100}%` }}
                        aria-hidden="true"
                      />
                    </li>
                  ))}
                </ol>
              )}
            </section>

            <section className="flex flex-col rounded-xl border border-stone-200 bg-white p-5">
              <h2 className="font-semibold text-stone-900">Préstamos por mes</h2>
              <ul className="mt-4 flex min-h-56 flex-1 gap-2">
                {resumen.porMes.map(({ mes, prestamos }) => (
                  <li
                    key={mes}
                    title={`${nombreMes(mes)}: ${cuantos(prestamos)}`}
                    className="group flex flex-1 flex-col items-center"
                  >
                    <div className="flex w-full flex-1 flex-col items-center justify-end border-b border-stone-300">
                      <span className="mb-1 text-sm font-semibold text-stone-900">{prestamos}</span>
                      {/* 85% para dejar lugar al número arriba de la barra */}
                      <div
                        className="w-full max-w-6 rounded-t bg-emerald-700 group-hover:bg-emerald-600"
                        style={{ height: `${(prestamos / maximoMes) * 85}%` }}
                        aria-hidden="true"
                      />
                    </div>
                    <span className="mt-2 text-xs text-stone-500">{nombreMes(mes)}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </>
      )}
    </>
  )
}
