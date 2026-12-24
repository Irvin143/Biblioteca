import { X } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'

interface Props {
  etiqueta: string
  ancho?: string
  onCerrar: () => void
  children: ReactNode
}

// Base de los modales: fondo oscuro, botón X y cierre con Escape
export function Modal({ etiqueta, ancho = 'w-[min(40rem,calc(100vw-2rem))]', onCerrar, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    ref.current?.showModal()
  }, [])

  return (
    <dialog
      ref={ref}
      aria-label={etiqueta}
      onClose={onCerrar}
      className={`m-auto max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-0 text-stone-700 shadow-2xl backdrop:bg-stone-950/60 backdrop:backdrop-blur-sm ${ancho}`}
    >
      <button
        type="button"
        onClick={() => ref.current?.close()}
        aria-label="Cerrar"
        className="absolute top-3 right-3 z-10 cursor-pointer rounded-full bg-white/90 p-1.5 text-stone-500 hover:bg-stone-100 hover:text-stone-900"
      >
        <X size={18} />
      </button>
      {children}
    </dialog>
  )
}