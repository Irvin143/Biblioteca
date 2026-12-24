import { getAuth } from '../context/sesion'

function EsqueletoTarjetaLibro() {
  const esBibliotecario = getAuth()?.usuario.rol === 'bibliotecario'

  return (
    <div
      aria-hidden="true"
      className="flex flex-col overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm"
    >
      {/* Portada */}
      <div className="aspect-[2/3] w-full animate-pulse bg-stone-200 motion-reduce:animate-none" />

      <div className="flex flex-1 flex-col p-3">
        {/* Título (2 líneas) */}
        <div className="h-4 w-5/6 animate-pulse rounded bg-stone-200 motion-reduce:animate-none" />
        <div className="mt-1.5 h-4 w-2/3 animate-pulse rounded bg-stone-200/80 motion-reduce:animate-none" />

        {/* Autor · año */}
        <div className="mt-2 h-3 w-1/2 animate-pulse rounded bg-stone-200/70 motion-reduce:animate-none" />

        {/* Badge disponibilidad */}
        <div className="mt-3 h-6 w-28 animate-pulse rounded-full bg-stone-200/80 motion-reduce:animate-none" />

        {esBibliotecario && (
          <div className="mt-auto pt-3">
            <div className="h-9 w-full animate-pulse rounded-lg bg-stone-200 motion-reduce:animate-none" />
          </div>
        )}
      </div>
    </div>
  )
}

export function EsqueletoCatalogo({ cantidad = 10 }: { cantidad?: number }) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Cargando catálogo"
      className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5"
    >
      <span className="sr-only">Cargando libros…</span>
      {Array.from({ length: cantidad }, (_, i) => (
        <EsqueletoTarjetaLibro key={i} />
      ))}
    </div>
  )
}