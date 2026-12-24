import type { Alumno, EstadoPrestamo, PaginaPrestamos, Prestamo } from '../types/prestamo'
import { api } from './client'

export async function listarPrestamos(estado: EstadoPrestamo | undefined, q: string, pagina: number) {
  const { data } = await api.get<PaginaPrestamos>('/prestamos', { params: { estado, q: q || undefined, pagina } })
  return data
}

export async function exportarPrestamos(estado: EstadoPrestamo | undefined, q: string) {
  const { data } = await api.get<Blob>('/prestamos/exportar', {
    params: { estado, q: q || undefined },
    responseType: 'blob',
  })
  const enlace = document.createElement('a')
  enlace.href = URL.createObjectURL(data)
  enlace.download = 'prestamos.csv'
  enlace.click()
  URL.revokeObjectURL(enlace.href)
}

export async function listarAlumnos() {
  const { data } = await api.get<Alumno[]>('/alumnos')
  return data
}

export async function misPrestamos() {
  const { data } = await api.get<Prestamo[]>('/mis-prestamos')
  return data
}

export async function crearPrestamo(datos: { libroId: number; alumnoId: number; fechaLimite: string }) {
  await api.post('/prestamos', datos)
}

export async function devolverPrestamo(id: number) {
  await api.post(`/prestamos/${id}/devolucion`)
}