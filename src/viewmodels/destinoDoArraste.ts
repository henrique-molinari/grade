import type { StatusTarefa, Tarefa } from '@/models/tarefa';

/**
 * Onde o cartão deve ficar ao ser solto sobre uma coluna (fim dela) ou sobre outro cartão
 * (no lugar dele). null quando nada muda.
 */
export function destinoDoArraste(
  tarefas: Tarefa[],
  arrastada: string,
  alvo: string,
  colunas: readonly string[],
): { status: StatusTarefa; posicao: number } | null {
  const tarefa = tarefas.find((t) => t.id === arrastada);
  if (!tarefa || arrastada === alvo) return null;

  const coluna = colunas.find((status) => status === alvo);
  if (coluna) {
    if (coluna === tarefa.status) return null;
    return { status: coluna, posicao: tarefas.filter((t) => t.status === coluna).length };
  }

  const sobre = tarefas.find((t) => t.id === alvo);
  if (!sobre) return null;
  const posicao = tarefas.filter((t) => t.status === sobre.status).indexOf(sobre);
  return { status: sobre.status, posicao };
}
