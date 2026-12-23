import { useEffect, useState } from 'react'
import { errorDeApi } from '../api/openlibrary'
import { misPrestamos } from '../api/prestamos'
import { TablaPrestamos } from '../components/TablaPrestamos'
import type { Prestamo } from '../types/prestamo'

export default function MisPrestamos() {
  const [prestamos, setPrestamos] = useState<Prestamo[]>()
  const [error, setError] = useState('')

  useEffect(() => {
    misPrestamos().then(setPrestamos).catch((e) => setError(errorDeApi(e)))
  }, [])

  return (
    <>
      <h1 className="font-serif text-3xl font-semibold text-stone-900">Mis préstamos</h1>
      {error ? (
        <p role="alert" className="mt-8 text-red-700">{error}</p>
      ) : prestamos ? (
        <TablaPrestamos prestamos={prestamos} />
      ) : (
        <p role="status" className="mt-8 text-stone-500">Cargando…</p>
      )}
    </>
  )
}