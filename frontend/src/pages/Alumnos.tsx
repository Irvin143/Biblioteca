import { useEffect, useState, type FormEvent } from 'react'
import { guardarAlumno } from '../api/alumnos'
import { errorDeApi } from '../api/openlibrary'
import { listarAlumnos } from '../api/prestamos'
import { Tabla } from '../components/Tabla'
import { useToast } from '../context/toast'
import type { Alumno } from '../types/prestamo'

const CAMPO = 'mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2'

export default function Alumnos() {
  const toast = useToast()
  const [alumnos, setAlumnos] = useState<Alumno[]>()
  const [editando, setEditando] = useState<Alumno>()
  const [guardando, setGuardando] = useState(false)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    listarAlumnos().then(setAlumnos).catch((e) => toast.error(errorDeApi(e)))
  }, [version, toast])

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const formulario = evento.currentTarget
    const datos = new FormData(formulario)
    setGuardando(true)
    try {
      await guardarAlumno(
        {
          nombre: String(datos.get('nombre')),
          email: String(datos.get('email')),
          password: String(datos.get('password')) || undefined,
        },
        editando?.id,
      )
      toast.exito(editando ? 'Alumno actualizado.' : 'Alumno registrado.')
      formulario.reset()
      setEditando(undefined)
      setVersion((v) => v + 1)
    } catch (e) {
      toast.error(errorDeApi(e))
    } finally {
      setGuardando(false)
    }
  }

  return (
    <>
      <h1 className="font-serif text-3xl font-semibold text-stone-900">Alumnos</h1>

      {/* La key reinicia el formulario al cambiar de alumno */}
      <form key={editando?.id ?? 'nuevo'} onSubmit={enviar} className="mt-6 grid gap-4 rounded-xl border border-stone-200 bg-white p-4 text-sm text-stone-600 sm:grid-cols-2 xl:grid-cols-4">
        <label>
          Nombre
          <input name="nombre" required maxLength={120} defaultValue={editando?.nombre} className={CAMPO} />
        </label>
        <label>
          Correo
          <input name="email" type="email" required autoComplete="off" defaultValue={editando?.email} className={CAMPO} />
        </label>
        <label>
          {editando ? 'Nueva contraseña (opcional)' : 'Contraseña'}
          <input name="password" type="password" required={!editando} minLength={8} maxLength={72} autoComplete="new-password" className={CAMPO} />
        </label>
        <div className="flex items-end gap-2">
          <button disabled={guardando} className="flex-1 cursor-pointer rounded-lg bg-emerald-900 py-2.5 font-semibold text-white hover:bg-emerald-800 disabled:cursor-wait disabled:opacity-60">
            {guardando ? 'Guardando…' : editando ? 'Guardar cambios' : 'Registrar'}
          </button>
          {editando && (
            <button type="button" onClick={() => setEditando(undefined)} className="cursor-pointer rounded-lg border border-stone-300 px-3 py-2.5">
              Cancelar
            </button>
          )}
        </div>
      </form>

      {alumnos ? (
        <Tabla
          filas={alumnos}
          vacio="No hay alumnos."
          columnas={[
            { titulo: 'Nombre', celda: (a) => a.nombre },
            { titulo: 'Correo', celda: (a) => a.email },
            {
              titulo: 'Acciones',
              celda: (a) => (
                <button type="button" onClick={() => setEditando(a)} className="cursor-pointer font-medium text-emerald-800 hover:underline">
                  Editar
                </button>
              ),
            },
          ]}
        />
      ) : (
        <p role="status" className="mt-8 text-stone-500">Cargando…</p>
      )}
    </>
  )
}