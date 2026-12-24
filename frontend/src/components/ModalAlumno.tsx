import { Eye, EyeOff } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { guardarAlumno } from '../api/alumnos'
import { errorDeApi } from '../api/openlibrary'
import { useToast } from '../context/toast'
import type { Alumno } from '../types/prestamo'
import { CampoTexto } from './CampoTexto'
import { Modal } from './Modal'

interface Props {
  alumno?: Alumno // si llega, se edita; si no, se registra uno nuevo
  onCerrar: () => void
  onGuardado: () => void
}

export function ModalAlumno({ alumno, onCerrar, onGuardado }: Props) {
  const toast = useToast()
  const [guardando, setGuardando] = useState(false)
  const [verPassword, setVerPassword] = useState(false)
  const titulo = alumno ? 'Editar alumno' : 'Nuevo alumno'

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const datos = new FormData(evento.currentTarget)
    setGuardando(true)
    try {
      await guardarAlumno(
        {
          nombre: String(datos.get('nombre')),
          email: String(datos.get('email')),
          password: String(datos.get('password')) || undefined,
        },
        alumno?.id,
      )
      toast.exito(alumno ? 'Alumno actualizado.' : 'Alumno registrado.')
      onGuardado()
      onCerrar()
    } catch (e) {
      toast.error(errorDeApi(e))
    } finally {
      setGuardando(false)
    }
  }

  return (
    <Modal etiqueta={titulo} ancho="w-[min(28rem,calc(100vw-2rem))]" onCerrar={onCerrar}>
      <h2 className="border-b border-stone-100 px-6 py-4 font-serif text-xl font-semibold text-stone-900">{titulo}</h2>
      <form onSubmit={enviar} className="grid gap-4 p-6">
        <CampoTexto
          etiqueta="Nombre completo"
          name="nombre"
          required
          maxLength={120}
          placeholder="Ej. Ana Torres López"
          autoComplete="off"
          defaultValue={alumno?.nombre}
        />
        <CampoTexto
          etiqueta="Correo"
          name="email"
          type="email"
          required
          placeholder="Ej. ana@escuela.edu"
          autoComplete="off"
          defaultValue={alumno?.email}
        />
        <div>
          <CampoTexto
            etiqueta={alumno ? 'Nueva contraseña (opcional)' : 'Contraseña'}
            name="password"
            type={verPassword ? 'text' : 'password'}
            required={!alumno}
            minLength={8}
            maxLength={72}
            placeholder={alumno ? 'Déjala vacía para no cambiarla' : 'Mínimo 8 caracteres'}
            autoComplete="new-password"
            accion={
              <button
                type="button"
                onClick={() => setVerPassword((v) => !v)}
                aria-label={verPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                aria-pressed={verPassword}
                className="cursor-pointer rounded p-1.5 text-stone-500 hover:text-stone-900"
              >
                {verPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            }
          />
          <p className="mt-1.5 text-xs text-stone-500">
            {alumno ? 'Si la cambias, se cerrarán sus sesiones abiertas.' : 'El alumno la usará para iniciar sesión.'}
          </p>
        </div>

        <div className="mt-2 flex justify-end gap-2 text-sm">
          <button type="button" onClick={onCerrar} className="cursor-pointer rounded-lg border border-stone-300 px-4 py-2.5 font-medium hover:bg-stone-50">
            Cancelar
          </button>
          <button disabled={guardando} className="cursor-pointer rounded-lg bg-emerald-900 px-5 py-2.5 font-semibold text-white hover:bg-emerald-800 disabled:cursor-wait disabled:opacity-60">
            {guardando ? 'Guardando…' : alumno ? 'Guardar cambios' : 'Registrar alumno'}
          </button>
        </div>
      </form>
    </Modal>
  )
}