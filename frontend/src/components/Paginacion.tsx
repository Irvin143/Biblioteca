interface Props {
  pagina: number
  paginas: number
  onCambiar: (pagina: number) => void
}

const BOTON = 'cursor-pointer rounded-lg border border-stone-300 px-4 py-2 disabled:cursor-default disabled:opacity-40'

export function Paginacion({ pagina, paginas, onCambiar }: Props) {
  if (paginas <= 1) return null

  return (
    <nav aria-label="Páginas" className="mt-8 flex items-center justify-center gap-4 text-sm">
      <button type="button" disabled={pagina <= 1} onClick={() => onCambiar(pagina - 1)} className={BOTON}>
        Anterior
      </button>
      <span className="text-stone-600">
        {pagina} de {paginas}
      </span>
      <button type="button" disabled={pagina >= paginas} onClick={() => onCambiar(pagina + 1)} className={BOTON}>
        Siguiente
      </button>
    </nav>
  )
}
