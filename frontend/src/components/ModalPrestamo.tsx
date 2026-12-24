import { useEffect, useState, type FormEvent } from 'react'
import { listarLibros } from '../api/libros'
import { errorDeApi } from '../api/openlibrary'
import { crearPrestamo, listarAlumnos } from '../api/prestamos'
import { useToast } from '../context/toast'
import type { Libro } from '../types/libro'
import type { Alumno } from '../types/prestamo'
import { Modal } from './Modal'

const CAMPO = 'mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2'

const enDias = (dias: number) => {
  const d = new Date()
  d.setDate(d.getDate() + dias)
  return d.toLocaleDateString('en-CA') // AAAA-MM-DD en hora local
}

interface Props {
  onCerrar: () => void
  onCreado: () => void
}

export function ModalPrestamo({ onCerrar, onCreado }: Props) {
  const toast = useToast()
  const [alumnos, setAlumnos] = useState<Alumno[]>([])
  const [libros, setLibros] = useState<Libro[]>([])
  const [busqueda, setBusqueda] = useState('')
  const [enviando, setEnviando] = useState(false)

  useEffect(() => {
    listarAlumnos().then(setAlumnos).catch((e) => toast.error(errorDeApi(e)))
  }, [toast])

  // Solo se ofrecen libros con copias disponibles
  useEffect(() => {
    const control = new AbortController()
    const espera = setTimeout(() => {
      listarLibros({ q: busqueda.trim() || undefined, disponible: true, pagina: 1 }, control.signal)
        .then((datos) => setLibros(datos.libros))
        .catch(() => {})
    }, 300)
    return () => {
      clearTimeout(espera)
      control.abort()
    }
  }, [busqueda])

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const datos = new FormData(evento.currentTarget)
    setEnviando(true)
    try {
      await crearPrestamo({
        alumnoId: Number(datos.get('alumnoId')),
        libroId: Number(datos.get('libroId')),
        fechaLimite: String(datos.get('fechaLimite')),
      })
      toast.exito('Préstamo registrado.')
      onCreado()
      onCerrar()
    } catch (e) {
      toast.error(errorDeApi(e))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <Modal etiqueta="Nuevo préstamo" ancho="w-[min(28rem,calc(100vw-2rem))]" onCerrar={onCerrar}>
      <h2 className="border-b border-stone-100 px-6 py-4 font-serif text-xl font-semibold text-stone-900">Nuevo préstamo</h2>
      <form onSubmit={enviar} className="grid gap-4 p-6 text-sm text-stone-600">
        <label>
          Alumno
          <select name="alumnoId" required className={CAMPO}>
            <option value="">Selecciona…</option>
            {alumnos.map((a) => (
              <option key={a.id} value={a.id}>{a.nombre}</option>
            ))}
          </select>
        </label>
        <label>
          Buscar libro
          <input type="search" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Título o autor" className={CAMPO} />
        </label>
        <label>
          Libro disponible
          <select name="libroId" required className={CAMPO}>
            <option value="">Selecciona…</option>
            {libros.map((l) => (
              <option key={l.id} value={l.id}>{l.titulo}</option>
            ))}
          </select>
        </label>
        <label>
          Fecha límite
          <input type="date" name="fechaLimite" required min={enDias(0)} max={enDias(60)} defaultValue={enDias(7)} className={CAMPO} />
        </label>
        <button disabled={enviando} className="mt-2 cursor-pointer rounded-lg bg-emerald-900 py-2.5 font-semibold text-white hover:bg-emerald-800 disabled:cursor-wait disabled:opacity-60">
          {enviando ? 'Guardando…' : 'Registrar préstamo'}
        </button>
      </form>
    </Modal>
  )
}