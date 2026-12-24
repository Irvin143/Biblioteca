const formato = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' })

export const pesos = (cantidad: number) => formato.format(cantidad)

export const dias = (cantidad: number) => `${cantidad} ${cantidad === 1 ? 'día' : 'días'}`
