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

export interface Ejemplar {
  id: number
  codigoInventario: string
  estado: 'disponible' | 'prestado' | 'baja'
}

export interface LibroDetallado extends Libro {
  isbn: string | null
  ejemplares: Ejemplar[]
}

export type DatosLibro = Pick<LibroDetallado, 'titulo' | 'autores' | 'anioPublicacion' | 'isbn'>