import { api } from './client'

export interface DatosAlumno {
  nombre: string
  email: string
  password?: string
}

export async function guardarAlumno(datos: DatosAlumno, id?: number) {
  if (id) await api.put(`/alumnos/${id}`, datos)
  else await api.post('/alumnos', datos)
}