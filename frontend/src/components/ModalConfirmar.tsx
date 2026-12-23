import { useEffect, useId, useRef } from 'react'

interface Props {
  abierto: boolean
  titulo: string
  mensaje: string
  textoConfirmar: string
  ocupado?: boolean
  onConfirmar: () => void
  onCancelar: () => void
}

// <dialog> nativo: atrapa el foco, se cierra con Escape y bloquea el fondo
export function ModalConfirmar({ abierto, titulo, mensaje, textoConfirmar, ocupado, onConfirmar, onCancelar }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()

  useEffect(() => {
    if (abierto) ref.current?.showModal()
    else ref.current?.close()
  }, [abierto])

  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      onClose={onCancelar}
      className="m-auto w-[min(24rem,calc(100vw-2rem))] rounded-2xl bg-white p-6 text-stone-700 shadow-xl backdrop:bg-stone-950/50"
    >
      <h2 id={id} className="font-serif text-xl font-semibold text-stone-900">
        {titulo}
      </h2>
      <p className="mt-2 text-sm">{mensaje}</p>

      <div className="mt-6 flex justify-end gap-3">
        <button
          type="button"
          autoFocus
          onClick={onCancelar}
          className="cursor-pointer rounded-lg border border-stone-300 px-4 py-2 text-sm font-medium hover:bg-stone-100"
        >
          Cancelar
        </button>
        <button
          type="button"
          disabled={ocupado}
          onClick={onConfirmar}
          className="cursor-pointer rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800 disabled:cursor-wait disabled:opacity-60"
        >
          {textoConfirmar}
        </button>
      </div>
    </dialog>
  )
}