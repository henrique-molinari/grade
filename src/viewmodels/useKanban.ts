import { useCallback, useRef, useState } from 'react';
import {
  compararTarefas,
  moverTarefa,
  ROTULO_STATUS,
  type StatusTarefa,
  type Tarefa,
} from '@/models/tarefa';
import { repositorioTarefas } from '@/repositories/tarefas';
import { useConsulta } from './useConsulta';

export type DadosTarefa = Pick<Tarefa, 'titulo' | 'prazo'>;

export function useKanban(materiaId: string) {
  const consulta = useCallback(() => repositorioTarefas.listar(materiaId), [materiaId]);
  const { dados, erro, falha, gravar, agir } = useConsulta(consulta);
  // Posições já escolhidas e ainda não gravadas, para o cartão não voltar ao lugar antigo.
  const [emGravacao, definirEmGravacao] = useState<Tarefa[]>();
  const [aviso, definirAviso] = useState('');
  const movimentosPendentes = useRef(0);

  const tarefas = emGravacao ?? dados?.itens;

  return {
    tarefas,
    invalidas: dados?.invalidos ?? 0,
    erro,
    falha,
    /** Descrição do último movimento, para leitores de tela. */
    aviso,
    criar: (tarefa: DadosTarefa) =>
      gravar(() => repositorioTarefas.criar({ ...tarefa, materiaId })),
    editar: (id: string, tarefa: DadosTarefa) =>
      gravar(() => repositorioTarefas.atualizar(id, tarefa)),
    excluir: (id: string) => gravar(() => repositorioTarefas.excluir(id)),
    apagarInvalidas: () => agir(() => repositorioTarefas.excluirInvalidas(materiaId)),
    mover: async (id: string, status: StatusTarefa, posicao: number): Promise<void> => {
      const tarefa = tarefas?.find((t) => t.id === id);
      if (!tarefas || !tarefa) return;
      const coluna = moverTarefa(tarefas, tarefa, status, posicao);
      const movidas = new Map(coluna.map((t) => [t.id, t]));
      definirEmGravacao(tarefas.map((t) => movidas.get(t.id) ?? t).sort(compararTarefas));
      definirAviso('');
      movimentosPendentes.current += 1;
      await agir(async () => {
        await repositorioTarefas.mover(id, status, posicao);
        const lugar = coluna.findIndex((t) => t.id === id) + 1;
        definirAviso(
          `“${tarefa.titulo}” movida para ${ROTULO_STATUS[status]}, posição ${String(lugar)}.`,
        );
      });
      // Só a última gravação devolve a tela ao banco; antes, apagaria um movimento ainda pendente.
      movimentosPendentes.current -= 1;
      if (movimentosPendentes.current === 0) definirEmGravacao(undefined);
    },
  };
}
