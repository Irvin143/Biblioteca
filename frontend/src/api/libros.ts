import type { DatosLibro, FiltrosLibros, LibroDetallado, PaginaLibros } from '../types/libro'
import { api } from './client'

export async function listarLibros(filtros: FiltrosLibros, signal?: AbortSignal) {
  const { data } = await api.get<PaginaLibros>('/libros', { params: filtros, signal })
  return data
}

export async function obtenerLibro(id: string) {
  const { data } = await api.get<LibroDetallado>(`/libros/${id}`)
  return data
}

export async function actualizarLibro(id: number, datos: DatosLibro) {
  await api.put(`/libros/${id}`, datos)
}

export async function agregarEjemplar(libroId: number) {
  await api.post(`/libros/${libroId}/ejemplares`)
}

export async function cambiarEstadoEjemplar(id: number, estado: 'disponible' | 'baja') {
  await api.patch(`/ejemplares/${id}`, { estado })
}