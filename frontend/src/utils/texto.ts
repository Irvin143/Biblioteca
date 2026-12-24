// Ignora mayúsculas y acentos: "sofia" encuentra a "Sofía"
export const normalizar = (texto: string) => texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()