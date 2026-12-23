import axios from 'axios'
import { cerrarSesion, getAuth } from '../context/sesion'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  // Render gratuito tarda cerca de un minuto en despertar
  timeout: 70_000,
})

api.interceptors.request.use((config) => {
  const auth = getAuth()
  if (auth) config.headers.Authorization = `Bearer ${auth.token}`
  return config
})

// Si el backend rechaza el token, se cierra la sesión y se vuelve al login
api.interceptors.response.use(undefined, (error: unknown) => {
  if (
    axios.isAxiosError(error) &&
    error.response?.status === 401 &&
    !error.config?.url?.startsWith('/auth/')
  ) {
    cerrarSesion()
    window.location.assign('/')
  }
  return Promise.reject(error)
})