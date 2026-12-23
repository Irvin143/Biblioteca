import type { InputHTMLAttributes, ReactNode } from 'react'
import { useId } from 'react'

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  etiqueta: string
  accion?: ReactNode
}

export function CampoTexto({ etiqueta, accion, ...props }: Props) {
  const id = useId()

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-stone-700">
        {etiqueta}
      </label>
      <div className="relative">
        <input
          id={id}
          className={`w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-stone-900 placeholder:text-stone-400 focus:border-emerald-700 focus:ring-3 focus:ring-emerald-700/15 focus:outline-none ${accion ? 'pr-20' : ''}`}
          {...props}
        />
        {accion && <div className="absolute inset-y-0 right-2 flex items-center">{accion}</div>}
      </div>
    </div>
  )
}
