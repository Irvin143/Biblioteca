// Página temporal mientras se construye cada módulo
export default function EnConstruccion({ titulo }: { titulo: string }) {
  return (
    <>
      <h1 className="font-serif text-3xl font-semibold text-stone-900">{titulo}</h1>
      <p className="mt-2 text-stone-500">En construcción</p>
    </>
  )
}