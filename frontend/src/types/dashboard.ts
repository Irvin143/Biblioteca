export interface Resumen {
  totales: { libros: number; disponibles: number; activos: number; vencidos: number }
  masPrestados: { id: number; titulo: string; prestamos: number }[]
  porMes: { mes: string; prestamos: number }[]
}
