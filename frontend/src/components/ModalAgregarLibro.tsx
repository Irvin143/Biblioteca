import { useEffect, useState, type FormEvent } from 'react'
import { listarCategorias } from '../api/categorias'
import { errorDeApi } from '../api/openlibrary'
import { useToast } from '../context/toast'
import type { Categoria } from '../types/libro'
import { Modal } from './Modal'

interface Props {
  titulo: string
  ocupado: boolean
  onConfirmar: (categoriaId: number | null) => void
  onCerrar: () => void
}

// Pregunta la categoría antes de guardar el libro
export function ModalAgregarLibro({ titulo, ocupado, onConfirmar, onCerrar }: Props) {
  const toast = useToast()
  const [categorias, setCategorias] = useState<Categoria[]>()

  useEffect(() => {
    listarCategorias()
      .then(setCategorias)
      .catch((e) => {
        setCategorias([]) // sin categorías el libro se puede agregar igual
        toast.error(errorDeApi(e))
      })
  }, [toast])

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    onConfirmar(Number(new FormData(evento.currentTarget).get('categoria')) || null)
  }

  return (
    <Modal etiqueta="Agregar libro" ancho="w-[min(26rem,calc(100vw-2rem))]" onCerrar={onCerrar}>
      <h2 className="border-b border-stone-100 px-6 py-4 font-serif text-xl font-semibold text-stone-900">Agregar libro</h2>
      <form onSubmit={enviar} className="grid gap-4 p-6 text-sm">
        <p className="font-semibold text-stone-900">{titulo}</p>
        <label className="font-medium">
          Categoría
          <select
            name="categoria"
            disabled={!categorias}
            className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-stone-900 focus:border-emerald-700 focus:ring-3 focus:ring-emerald-700/15 focus:outline-none"
          >
            <option value="">{categorias ? 'Sin categoría' : 'Cargando…'}</option>
            {categorias?.map((c) => (
              <option key={c.id} value={c.id}>{c.nombre}</option>
            ))}
          </select>
        </label>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onCerrar} className="cursor-pointer rounded-lg border border-stone-300 px-4 py-2.5 font-medium hover:bg-stone-50">
            Cancelar
          </button>
          <button disabled={ocupado || !categorias} className="cursor-pointer rounded-lg bg-emerald-900 px-5 py-2.5 font-semibold text-white hover:bg-emerald-800 disabled:cursor-wait disabled:opacity-60">
            {ocupado ? 'Agregando…' : 'Agregar'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
