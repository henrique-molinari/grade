import { describe, expect, it } from 'vitest';
import { contarAcertos, type Questao } from './questao';

describe('correção', () => {
  it('conta só as respostas certas; sem resposta não vale', () => {
    const questoes = [
      { id: 'a', correta: 0 },
      { id: 'b', correta: 1 },
      { id: 'c', correta: 0 },
    ] as Questao[];
    expect(contarAcertos(questoes, { a: 0, b: 0 })).toBe(1);
    expect(contarAcertos(questoes, {})).toBe(0);
  });
});
