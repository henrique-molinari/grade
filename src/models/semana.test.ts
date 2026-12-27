import { describe, expect, it } from 'vitest';
import { dataCurta, diaLocal, diasDaSemana, somarDias } from './semana';

describe('semana', () => {
  it('usa o dia local, mesmo perto da meia-noite', () => {
    expect(diaLocal(new Date(2027, 0, 5, 23, 59))).toBe('2027-01-05');
    expect(diaLocal(new Date(2027, 0, 5, 0, 0))).toBe('2027-01-05');
  });

  it('atravessa mês, ano e 29 de fevereiro', () => {
    expect(somarDias('2026-12-31', 1)).toBe('2027-01-01');
    expect(somarDias('2028-03-01', -1)).toBe('2028-02-29');
  });

  it.each(['2026-12-27', '2026-12-30', '2027-01-02'])('%s: semana de domingo a sábado', (dia) => {
    const dias = diasDaSemana(dia);
    expect(dias).toHaveLength(7);
    expect([dias[0], dias[6]]).toEqual(['2026-12-27', '2027-01-02']);
  });

  it('formata em DD/MM/AAAA', () => {
    expect(dataCurta('2027-01-05')).toBe('05/01/2027');
  });
});
