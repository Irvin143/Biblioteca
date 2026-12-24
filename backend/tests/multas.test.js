import { calcularMulta, diasDeRetraso } from '../src/utils/multas.js';

test('cuenta solo los días posteriores a la fecha límite', () => {
  expect(diasDeRetraso('2026-01-10', '2026-01-08')).toBe(0);
  expect(diasDeRetraso('2026-01-10', '2026-01-10')).toBe(0);
  expect(diasDeRetraso('2026-01-10', '2026-01-13')).toBe(3);
  expect(diasDeRetraso('2025-12-31', '2026-01-02')).toBe(2);
});

test('la multa es proporcional a los días', () => {
  delete process.env.MULTA_POR_DIA;
  expect(calcularMulta(0)).toBe(0);
  expect(calcularMulta(3)).toBe(15);
});
