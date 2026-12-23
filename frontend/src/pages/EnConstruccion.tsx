import { useNavigate } from 'react-router-dom'
import { cerrarSesion } from '../context/sesion'

// Página temporal mientras se construye cada módulo
export default function EnConstruccion({ titulo }: { titulo: string }) {
  const navigate = useNavigate()

  function salir() {
    cerrarSesion()
    navigate('/', { replace: true })
  }

  return (
    <main className="grid min-h-screen place-content-center gap-4 bg-stone-50 text-center">
      <h1 className="font-serif text-3xl font-semibold text-stone-900">{titulo}</h1>
      <p className="text-stone-500">En construcción</p>
      <button type="button" onClick={salir} className="font-medium text-emerald-800 underline">
        Cerrar sesión
      </button>
    </main>
  )
}
