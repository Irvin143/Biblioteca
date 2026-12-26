import { capitalizar } from '../src/utils/texto.js';

test('pone en mayúscula las iniciales de un nombre', () => {
  expect(capitalizar('ana lopez')).toBe('Ana Lopez');
  expect(capitalizar('  MARÍA   de la CRUZ ')).toBe('María de la Cruz');
  expect(capitalizar('ángel pérez-gómez')).toBe('Ángel Pérez-Gómez');
});
