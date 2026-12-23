import { CheckCircle2, X, XCircle } from 'lucide-react'
import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { ToastContext } from '../context/toast'

type Tipo = 'exito' | 'error'

const ESTILOS = {
  exito: { caja: 'border-emerald-200', icono: 'text-emerald-700', barra: 'bg-emerald-600', Icono: CheckCircle2 },
  error: { caja: 'border-red-200', icono: 'text-red-600', barra: 'bg-red-500', Icono: XCircle },
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<{ id: string; tipo: Tipo; mensaje: string }[]>([])

  const cerrar = useCallback((id: string) => {
    setToasts((lista) => lista.filter((t) => t.id !== id))
  }, [])

  const toast = useMemo(() => {
    const mostrar = (tipo: Tipo, mensaje: string) => {
      const id = `${Date.now()}-${Math.random()}`
      setToasts((lista) => [...lista, { id, tipo, mensaje }])
      setTimeout(() => cerrar(id), 4000)
    }
    return {
      exito: (mensaje: string) => mostrar('exito', mensaje),
      error: (mensaje: string) => mostrar('error', mensaje),
    }
  }, [cerrar])

  return (
    <ToastContext.Provider value={toast}>
      {children}

      {/* Móvil: centrado arriba. Escritorio: arriba a la derecha */}
      <div className="pointer-events-none fixed inset-x-0 top-4 z-50 flex flex-col items-center gap-2 md:inset-x-auto md:right-4">
        {toasts.map(({ id, tipo, mensaje }) => {
          const { caja, icono, barra, Icono } = ESTILOS[tipo]
          return (
            <div
              key={id}
              role={tipo === 'error' ? 'alert' : 'status'}
              className={`pointer-events-auto relative flex w-[min(20rem,calc(100vw-2rem))] items-start gap-3 overflow-hidden rounded-xl border bg-white p-3 pl-4 shadow-lg transition-all duration-300 motion-reduce:transition-none starting:-translate-y-4 starting:opacity-0 ${caja}`}
            >
              <span className={`absolute inset-y-0 left-0 w-1 ${barra}`} aria-hidden="true" />
              <Icono size={20} className={`mt-0.5 shrink-0 ${icono}`} aria-hidden="true" />
              <p className="flex-1 text-sm font-medium text-stone-700">{mensaje}</p>
              <button
                type="button"
                onClick={() => cerrar(id)}
                aria-label="Cerrar notificación"
                className="shrink-0 cursor-pointer rounded-md p-0.5 text-stone-400 hover:text-stone-700"
              >
                <X size={16} />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}