import { createContext, useContext } from 'react'

export interface Toast {
  exito: (mensaje: string) => void
  error: (mensaje: string) => void
}

export const ToastContext = createContext<Toast | null>(null)

export function useToast() {
  const toast = useContext(ToastContext)
  if (!toast) throw new Error('useToast debe usarse dentro de ToastProvider')
  return toast
}