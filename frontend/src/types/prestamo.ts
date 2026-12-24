export type EstadoPrestamo = 'activo' | 'vencido' | 'devuelto'

export interface Prestamo {
  id: number
  alumno: string
  libro: string
  codigo: string
  fechaPrestamo: string
  fechaLimite: string
  fechaDevolucion: string | null
  estado: EstadoPrestamo
}

export interface PaginaPrestamos {
  prestamos: Prestamo[]
  pagina: number
  paginas: number
}

export interface Alumno {
  id: number
  nombre: string
  email: string
}