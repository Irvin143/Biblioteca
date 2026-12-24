import { Modal } from './Modal'
import { Portada } from './Portada'
import type { Libro } from '../types/libro'

// Solo lectura: usa los datos que ya trae el catálogo, sin pedir nada más
export function ModalDetalle({ libro, onCerrar }: { libro: Libro; onCerrar: () => void }) {
  const disponible = libro.disponibles > 0

  return (
    <Modal etiqueta={libro.titulo} onCerrar={onCerrar}>
      <div className="grid sm:grid-cols-[14rem_1fr]">
        <div className="flex justify-center bg-emerald-950 p-6">
          <Portada titulo={libro.titulo} url={libro.portadaUrl} className="max-w-44 self-center rounded-lg shadow-xl" />
        </div>

        <div className="flex flex-col p-6 sm:p-8">
          <p
            className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${
              disponible ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-700'
            }`}
          >
            {disponible ? 'Disponible' : 'No disponible'}
          </p>
          <h2 className="mt-4 font-serif text-3xl leading-tight font-semibold text-stone-900">{libro.titulo}</h2>
          <p className="mt-2 text-stone-500">{libro.autores}</p>

          <dl className="mt-8 grid grid-cols-3 gap-3 border-t border-stone-100 pt-6 text-center">
            {[
              ['Publicado', libro.anioPublicacion ?? '—'],
              ['Ejemplares', libro.total],
              ['Disponibles', libro.disponibles],
            ].map(([nombre, valor]) => (
              <div key={nombre} className="rounded-xl bg-stone-50 py-3">
                <dd className="font-serif text-2xl font-semibold text-emerald-900">{valor}</dd>
                <dt className="text-xs text-stone-500">{nombre}</dt>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </Modal>
  )
}