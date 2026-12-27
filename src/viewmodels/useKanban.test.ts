import { act, renderHook, waitFor } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { compararTarefas, type Tarefa } from '@/models/tarefa';
import { banco } from '@/repositories/banco';
import { repositorioMaterias } from '@/repositories/materias';
import { repositorioTarefas } from '@/repositories/tarefas';
import { useKanban } from './useKanban';

it('antes de gravar, mostra as tarefas na ordem do model, inclusive nos empates', async () => {
  const { id: materiaId } = await repositorioMaterias.criar({ nome: 'M', cor: '#F44336' });
  const tarefa = (fim: string, ordem: number): Tarefa => ({
    id: `00000000-0000-4000-8000-00000000000${fim}`,
    materiaId,
    titulo: fim,
    status: 'aFazer',
    ordem,
    prazo: null,
  });
  const [c, a, b] = [tarefa('c', 1), tarefa('a', 1), tarefa('b', 0)];
  await banco.tarefas.bulkAdd([c, a, b]);
  const { result } = renderHook(() => useKanban(materiaId));
  await waitFor(() => {
    expect(result.current.tarefas).toHaveLength(3);
  });
  // A gravação fica pendente, para observar o estado intermediário.
  vi.spyOn(repositorioTarefas, 'mover').mockReturnValue(new Promise<void>(() => undefined));

  act(() => {
    void result.current.mover(b.id, 'feito', 0);
  });

  const esperada = [{ ...b, status: 'feito' as const, ordem: 0 }, a, c].sort(compararTarefas);
  expect(result.current.tarefas).toEqual(esperada);
});
