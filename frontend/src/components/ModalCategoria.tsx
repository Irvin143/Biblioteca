import { useState, type FormEvent } from 'react'
import { guardarCategoria } from '../api/categorias'
import { errorDeApi } from '../api/openlibrary'
import { useToast } from '../context/toast'
import type { Categoria } from '../types/libro'
import { CampoTexto } from './CampoTexto'
import { Modal } from './Modal'

interface Props {
  categoria?: Categoria // si llega, se edita; si no, se crea
  onCerrar: () => void
  onGuardado: () => void
}

export function ModalCategoria({ categoria, onCerrar, onGuardado }: Props) {
  const toast = useToast()
  const [guardando, setGuardando] = useState(false)
  const titulo = categoria ? 'Editar categoría' : 'Nueva categoría'

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const nombre = String(new FormData(evento.currentTarget).get('nombre'))
    setGuardando(true)
    try {
      await guardarCategoria(nombre, categoria?.id)
      toast.exito(categoria ? 'Categoría actualizada.' : 'Categoría creada.')
      onGuardado()
      onCerrar()
    } catch (e) {
      toast.error(errorDeApi(e))
    } finally {
      setGuardando(false)
    }
  }

  return (
    <Modal etiqueta={titulo} ancho="w-[min(26rem,calc(100vw-2rem))]" onCerrar={onCerrar}>
      <h2 className="border-b border-stone-100 px-6 py-4 font-serif text-xl font-semibold text-stone-900">{titulo}</h2>
      <form onSubmit={enviar} className="grid gap-4 p-6">
        <CampoTexto
          etiqueta="Nombre"
          name="nombre"
          pattern="[\p{L}\p{M} .'\-]+"
          title="Solo puede llevar letras"
          required
          maxLength={60}
          placeholder="Ej. Historia"
          autoComplete="off"
          defaultValue={categoria?.nombre}
        />
        <div className="flex justify-end gap-2 text-sm">
          <button type="button" onClick={onCerrar} className="cursor-pointer rounded-lg border border-stone-300 px-4 py-2.5 font-medium hover:bg-stone-50">
            Cancelar
          </button>
          <button disabled={guardando} className="cursor-pointer rounded-lg bg-emerald-900 px-5 py-2.5 font-semibold text-white hover:bg-emerald-800 disabled:cursor-wait disabled:opacity-60">
            {guardando ? 'Guardando…' : 'Guardar'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
