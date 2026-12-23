// Las portadas las sirve el backend: la ruta guardada es relativa a él
export const urlPortada = (ruta: string) => new URL(ruta, import.meta.env.VITE_API_URL).href