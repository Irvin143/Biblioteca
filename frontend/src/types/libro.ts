export interface Libro {
  id: number
  titulo: string
  autores: string
  anioPublicacion: number | null
  portadaUrl: string | null
  total: number
  disponibles: number
}

export interface PaginaLibros {
  libros: Libro[]
  total: number
  pagina: number
  paginas: number
}

export interface FiltrosLibros {
  q?: string
  disponible?: boolean
  pagina: number
}