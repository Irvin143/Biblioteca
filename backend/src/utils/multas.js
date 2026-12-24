const DIA = 24 * 60 * 60 * 1000;

// Las fechas llegan como AAAA-MM-DD. Devolver el mismo día límite no genera retraso
export const diasDeRetraso = (fechaLimite, entrega) =>
  Math.max(0, Math.round((Date.parse(entrega) - Date.parse(fechaLimite)) / DIA));

export const calcularMulta = (dias) => dias * Number(process.env.MULTA_POR_DIA || 5);
