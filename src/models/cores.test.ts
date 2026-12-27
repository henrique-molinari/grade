import { describe, expect, it } from 'vitest';
import { contraste, CORES_MATERIA, corDoTextoSobre } from './cores';

describe('cores das matérias', () => {
  it('tem as 10 cores do protótipo, sem repetição e com o vermelho como padrão', () => {
    expect(new Set(CORES_MATERIA.map((cor) => cor.hex)).size).toBe(10);
    expect(CORES_MATERIA[0].hex).toBe('#F44336');
  });

  it.each(CORES_MATERIA)('$nome recebe texto com contraste AA', ({ hex }) => {
    expect(contraste(hex, corDoTextoSobre(hex))).toBeGreaterThanOrEqual(4.5);
  });

  it('calcula os extremos da escala WCAG', () => {
    expect(contraste('#000000', '#FFFFFF')).toBeCloseTo(21);
    expect(contraste('#777777', '#777777')).toBe(1);
  });
});
