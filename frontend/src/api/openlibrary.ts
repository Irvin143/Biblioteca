import { isAxiosError } from 'axios'
import { api } from './client'

export interface Resultado {
  olid: string
  titulo: string
  autores: string
  anioPublicacion: number | null
  coverId: number | null
  isbn: string | null
  registrado: boolean
}

export async function buscarEnOpenLibrary(q: string, signal?: AbortSignal) {
  const { data } = await api.get<Resultado[]>('/openlibrary/buscar', { params: { q }, signal })
  return data
}

export async function registrarLibro(
  { registrado, ...libro }: Resultado,
  copias: number,
  categoriaId: number | null,
) {
  void registrado // solo se usa en pantalla
  await api.post('/libros', { ...libro, copias, categoriaId })
}

export const errorDeApi = (error: unknown) =>
  (isAxiosError<{ error?: string }>(error) && error.response?.data.error) ||
  'No pudimos conectar con el servidor.'