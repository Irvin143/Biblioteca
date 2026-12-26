const MINUSCULAS = new Set(['de', 'del', 'la', 'las', 'los', 'y', 'e']);

// "  ana   LOPEZ de la cruz " -> "Ana Lopez de la Cruz"
export const capitalizar = (texto) =>
  texto
    .trim()
    .toLocaleLowerCase('es')
    .split(/\s+/)
    .map((palabra, i) =>
      i > 0 && MINUSCULAS.has(palabra)
        ? palabra
        : palabra.replace(/(^|-)\p{L}/gu, (letra) => letra.toLocaleUpperCase('es')),
    )
    .join(' ');
