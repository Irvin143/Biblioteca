import type { Resumen } from '../types/dashboard'
import { api } from './client'

export async function verResumen() {
  const { data } = await api.get<Resumen>('/dashboard')
  return data
}
