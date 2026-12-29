import type { Quadro } from '@/models/quadro';
import { esquemaTarefa, ordemNoFim } from '@/models/tarefa';
import { banco } from './banco';

/** Só dentro de uma transação que abrange as tarefas. */
export async function moverTarefasDeEtapasRemovidas(
  materiaId: string,
  quadro: Quadro,
): Promise<void> {
  const primeira = quadro.colunas[0]?.id ?? '';
  const existentes = new Set(quadro.colunas.map((c) => c.id));
  const tarefas = (await banco.tarefas.where('materiaId').equals(materiaId).toArray()).flatMap(
    (registro) => {
      const lida = esquemaTarefa.safeParse(registro);
      return lida.success ? [lida.data] : [];
    },
  );
  let ordem = ordemNoFim(tarefas, primeira);
  const orfas = tarefas
    .filter((t) => !existentes.has(t.status))
    .sort((a, b) => a.ordem - b.ordem)
    .map((t) => ({ ...t, status: primeira, ordem: ordem++ }));
  await banco.tarefas.bulkPut(orfas);
}
