import { BookOpen } from 'lucide-react'
import { useState } from 'react'
import type { Libro } from '../types/libro'
import { urlPortada } from '../utils/portada'

export function TarjetaLibro({ libro }: { libro: Libro }) {
  const [sinImagen, setSinImagen] = useState(false)
  const disponible = libro.disponibles > 0

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
      {libro.portadaUrl && !sinImagen ? (
        <img
          src={urlPortada(libro.portadaUrl)}
          alt={`Portada de ${libro.titulo}`}
          loading="lazy"
          onError={() => setSinImagen(true)}
          className="aspect-[2/3] w-full object-cover"
        />
      ) : (
        <div className="grid aspect-[2/3] place-content-center justify-items-center gap-3 bg-emerald-900 p-4 text-center text-amber-50">
          <BookOpen size={32} aria-hidden="true" />
          <span className="line-clamp-3 font-serif text-lg">{libro.titulo}</span>
        </div>
      )}

      <div className="flex flex-1 flex-col p-3">
        <h2 className="line-clamp-2 text-sm font-semibold text-stone-900">{libro.titulo}</h2>
        <p className="mt-0.5 line-clamp-1 text-xs text-stone-500">
          {libro.autores}
          {libro.anioPublicacion && ` · ${libro.anioPublicacion}`}
        </p>
        <p
          className={`mt-3 w-fit rounded-full px-2.5 py-1 text-xs font-medium ${
            disponible ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-700'
          }`}
        >
          {disponible ? `${libro.disponibles} de ${libro.total} disponibles` : 'No disponible'}
        </p>
      </div>
    </article>
  )
}