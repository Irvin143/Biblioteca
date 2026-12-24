// Excel ejecuta como fórmula lo que empieza con = + - @, por eso se antepone un apóstrofo
const celda = (valor) => {
  let texto = String(valor ?? '');
  if (/^[=+\-@\t\r]/.test(texto)) texto = `'${texto}`;
  return `"${texto.replace(/"/g, '""')}"`;
};

// El BOM inicial hace que Excel respete los acentos
export const aCsv = (encabezados, filas) =>
  '\uFEFF' + [encabezados, ...filas].map((fila) => fila.map(celda).join(',')).join('\r\n');