import { BookOpen } from 'lucide-react'
import { useState } from 'react'
import { urlPortada } from '../utils/portada'

interface Props {
  titulo: string
  url: string | null
  className?: string
}

// Muestra la portada o, si no hay, una genérica con el título
export function Portada({ titulo, url, className = '' }: Props) {
  const [sinImagen, setSinImagen] = useState(false)

  if (url && !sinImagen) {
    return (
      <img
        src={urlPortada(url)}
        alt={`Portada de ${titulo}`}
        loading="lazy"
        onError={() => setSinImagen(true)}
        className={`aspect-[2/3] w-full object-cover ${className}`}
      />
    )
  }

  return (
    <div className={`grid aspect-[2/3] w-full place-content-center justify-items-center gap-3 bg-emerald-900 p-4 text-center text-amber-50 ${className}`}>
      <BookOpen size={32} aria-hidden="true" />
      <span className="line-clamp-4 font-serif text-lg">{titulo}</span>
    </div>
  )
}