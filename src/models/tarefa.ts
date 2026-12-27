import { esquemaId, LIMITES, textoObrigatorio, z } from './validacao';

/** Colunas do kanban, na ordem de exibição. */
export const STATUS_TAREFA = ['aFazer', 'fazendo', 'revisar', 'feito'] as const;

export const ROTULO_STATUS: Record<(typeof STATUS_TAREFA)[number], string> = {
  aFazer: 'A fazer',
  fazendo: 'Fazendo',
  revisar: 'Revisar',
  feito: 'Feito',
};

export const esquemaTarefa = z.strictObject({
  id: esquemaId,
  materiaId: esquemaId,
  titulo: textoObrigatorio('Título da tarefa', LIMITES.tituloTarefa),
  status: z.enum(STATUS_TAREFA),
  /** Posição na coluna; pode ter lacunas. */
  ordem: z.int().nonnegative(),
  /** Dia local AAAA-MM-DD, sem hora nem fuso; null é sem prazo. */
  prazo: z.iso.date('Prazo: informe uma data válida.').nullable(),
});

export type Tarefa = z.infer<typeof esquemaTarefa>;
export type StatusTarefa = Tarefa['status'];

/** Ordem de exibição; o id desempata, para o resultado ser sempre o mesmo. */
export function compararTarefas(a: Tarefa, b: Tarefa): number {
  return a.ordem - b.ordem || (a.id < b.id ? -1 : 1);
}

/** RN-002: tarefa nova entra no fim da coluna. */
export function ordemNoFim(tarefas: Tarefa[], status: StatusTarefa): number {
  return Math.max(-1, ...tarefas.filter((t) => t.status === status).map((t) => t.ordem)) + 1;
}

/**
 * RN-003: a tarefa movida ocupa a posição dada (0 é o topo; além do fim, vai para o fim) e a
 * coluna de destino é renumerada. Devolve essa coluna, que é tudo o que muda.
 */
export function moverTarefa(
  tarefas: Tarefa[],
  tarefa: Tarefa,
  status: StatusTarefa,
  posicao: number,
): Tarefa[] {
  const destino = tarefas
    .filter((t) => t.status === status && t.id !== tarefa.id)
    .sort(compararTarefas);
  destino.splice(Math.max(0, posicao), 0, { ...tarefa, status });
  return destino.map((t, ordem) => ({ ...t, ordem }));
}
