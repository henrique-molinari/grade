import { describe, expect, it } from 'vitest';
import type { StatusTarefa, Tarefa } from '@/models/tarefa';
import { destinoDoArraste } from './destinoDoArraste';

const tarefa = (id: string, status: StatusTarefa, ordem: number): Tarefa => ({
  id,
  materiaId: 'm',
  titulo: id,
  status,
  ordem,
  prazo: null,
});

const colunas = ['aFazer', 'fazendo', 'revisar', 'feito'];
const tarefas = [tarefa('a', 'aFazer', 0), tarefa('b', 'aFazer', 1), tarefa('c', 'feito', 0)];

describe('destino do arraste', () => {
  it.each([
    ['a', 'b', { status: 'aFazer', posicao: 1 }],
    ['b', 'a', { status: 'aFazer', posicao: 0 }],
    ['a', 'c', { status: 'feito', posicao: 0 }],
    ['a', 'feito', { status: 'feito', posicao: 1 }],
    ['a', 'revisar', { status: 'revisar', posicao: 0 }],
  ])('%s sobre %s', (arrastada, alvo, esperado) => {
    expect(destinoDoArraste(tarefas, arrastada, alvo, colunas)).toEqual(esperado);
  });

  it.each([
    ['a', 'a'],
    ['a', 'aFazer'],
    ['a', 'sumiu'],
    ['sumiu', 'a'],
  ])('nada muda para %s sobre %s', (arrastada, alvo) => {
    expect(destinoDoArraste(tarefas, arrastada, alvo, colunas)).toBeNull();
  });
});
