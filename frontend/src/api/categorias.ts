import type { Categoria } from '../types/libro'
import { api } from './client'

export async function listarCategorias() {
  const { data } = await api.get<Categoria[]>('/categorias')
  return data
}

export async function guardarCategoria(nombre: string, id?: number) {
  if (id) await api.put(`/categorias/${id}`, { nombre })
  else await api.post('/categorias', { nombre })
}

export async function eliminarCategoria(id: number) {
  await api.delete(`/categorias/${id}`)
}
