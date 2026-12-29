import { describe, expect, it } from 'vitest';
import { moverTarefa, ordemNoFim, type StatusTarefa, type Tarefa } from './tarefa';

const tarefa = (id: string, status: StatusTarefa, ordem: number): Tarefa => ({
  id,
  materiaId: 'm',
  titulo: id,
  status,
  ordem,
  prazo: null,
});

const a = tarefa('a', 'aFazer', 0);
const b = tarefa('b', 'aFazer', 4);
const c = tarefa('c', 'feito', 9);
const todas = [b, c, a];

describe('RN-002: tarefa nova no fim da coluna', () => {
  it('conta só a coluna pedida e respeita lacunas', () => {
    expect(ordemNoFim(todas, 'aFazer')).toBe(5);
    expect(ordemNoFim(todas, 'revisar')).toBe(0);
  });
});

describe('RN-003: mover tarefa', () => {
  it.each<[string, Tarefa, StatusTarefa, number, string[]]>([
    ['para o topo da própria coluna', b, 'aFazer', 0, ['b', 'a']],
    ['para o meio de outra coluna', c, 'aFazer', 1, ['a', 'c', 'b']],
    ['além do fim', c, 'aFazer', 99, ['a', 'b', 'c']],
    ['com posição negativa', c, 'aFazer', -1, ['c', 'a', 'b']],
    ['para coluna vazia', a, 'revisar', 0, ['a']],
  ])('%s', (_, movida, status, posicao, esperado) => {
    const coluna = moverTarefa(todas, movida, status, posicao);
    expect(coluna.map((t) => t.id)).toEqual(esperado);
    expect(coluna.map((t) => t.ordem)).toEqual(esperado.map((_id, i) => i));
    expect(coluna.every((t) => t.status === status)).toBe(true);
  });

  it('não altera as tarefas recebidas', () => {
    moverTarefa(todas, c, 'aFazer', 0);
    expect(todas).toEqual([b, c, a]);
    expect(c).toMatchObject({ status: 'feito', ordem: 9 });
  });
});
