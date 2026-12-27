import { describe, expect, it } from 'vitest';
import { seSobrepoem, terminaDepois } from './bloco';

describe('sobreposição de horários', () => {
  const base = { diaSemana: 1, inicio: '08:00', fim: '10:00' };
  it.each([
    [{ diaSemana: 1, inicio: '09:00', fim: '11:00' }, true],
    [{ diaSemana: 1, inicio: '08:30', fim: '09:00' }, true],
    [{ diaSemana: 1, inicio: '10:00', fim: '11:00' }, false],
    [{ diaSemana: 1, inicio: '07:00', fim: '08:00' }, false],
    [{ diaSemana: 2, inicio: '08:00', fim: '10:00' }, false],
  ])('%o: %s', (outro, esperado) => {
    expect(seSobrepoem(base, outro)).toBe(esperado);
    expect(seSobrepoem(outro, base)).toBe(esperado);
  });
});

it('o horário precisa terminar depois de começar', () => {
  expect(terminaDepois({ inicio: '08:00', fim: '08:01' })).toBe(true);
  expect(terminaDepois({ inicio: '08:00', fim: '08:00' })).toBe(false);
});
