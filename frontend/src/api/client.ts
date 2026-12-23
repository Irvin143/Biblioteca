import axios from 'axios'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  // Render gratuito tarda cerca de un minuto en despertar
  timeout: 70_000,
})
