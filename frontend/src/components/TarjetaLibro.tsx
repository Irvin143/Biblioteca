import { Pencil } from 'lucide-react'
import { getAuth } from '../context/sesion'
import type { Libro } from '../types/libro'
import { Portada } from './Portada'

interface Props {
  libro: Libro
  onEditar: () => void
}

export function TarjetaLibro({ libro, onEditar }: Props) {
  const disponible = libro.disponibles > 0
  const esBibliotecario = getAuth()?.usuario.rol === 'bibliotecario'

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm transition hover:shadow-md">
      <Portada titulo={libro.titulo} url={libro.portadaUrl} />

      <div className="flex flex-1 flex-col p-3">
        {libro.categoria && (
          <p className="mb-1 truncate text-[11px] font-semibold tracking-wide text-emerald-800 uppercase">
            {libro.categoria.nombre}
          </p>
        )}
        <h2 className="line-clamp-2 text-sm font-semibold text-stone-900">{libro.titulo}</h2>
        <p className="mt-0.5 line-clamp-1 text-xs text-stone-500">
          {libro.autores}
          {libro.anioPublicacion && ` · ${libro.anioPublicacion}`}
        </p>
        <p className={`mt-3 w-fit rounded-full px-2.5 py-1 text-xs font-medium ${disponible ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-700'}`}>
          {disponible ? `${libro.disponibles} de ${libro.total} disponibles` : 'No disponible'}
        </p>

        {esBibliotecario && (
          <div className="mt-auto pt-3">
            <button
              type="button"
              onClick={onEditar}
              className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-emerald-900 py-2 text-sm font-medium text-white hover:bg-emerald-800"
            >
              <Pencil size={15} aria-hidden="true" /> Editar
            </button>
          </div>
        )}
      </div>
    </article>
  )
}