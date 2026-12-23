import type { FiltrosLibros, PaginaLibros } from '../types/libro'
import { api } from './client'

export async function listarLibros(filtros: FiltrosLibros, signal?: AbortSignal) {
  const { data } = await api.get<PaginaLibros>('/libros', { params: filtros, signal })
  return data
}