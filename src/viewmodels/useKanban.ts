import { useCallback, useRef, useState } from 'react';
import type { Materia } from '@/models/materia';
import { colunaDe, type Quadro, quadroDe } from '@/models/quadro';
import { compararTarefas, moverTarefa, type StatusTarefa, type Tarefa } from '@/models/tarefa';
import { repositorioMaterias } from '@/repositories/materias';
import { repositorioTarefas } from '@/repositories/tarefas';
import { useConsulta } from './useConsulta';

export type DadosTarefa = Pick<Tarefa, 'titulo' | 'prazo' | 'descricao'>;

export function useKanban(materiaId: string, inicial?: Materia) {
  const consulta = useCallback(() => repositorioTarefas.listar(materiaId), [materiaId]);
  const { dados, erro, falha, gravar, agir } = useConsulta(consulta);
  // Posições já escolhidas e ainda não gravadas, para o cartão não voltar ao lugar antigo.
  const [emGravacao, definirEmGravacao] = useState<Tarefa[]>();
  const [aviso, definirAviso] = useState('');
  const [quadro, definirQuadro] = useState(() => quadroDe(inicial ?? {}));
  const movimentosPendentes = useRef(0);

  // Tarefa de etapa desconhecida (cópia importada) aparece na primeira.
  const tarefas = (emGravacao ?? dados?.itens)?.map((t) => {
    const { id } = colunaDe(quadro, t.status);
    return id === t.status ? t : { ...t, status: id };
  });

  return {
    quadro,
    tarefas,
    invalidas: dados?.invalidos ?? 0,
    erro,
    falha,
    /** Descrição do último movimento, para leitores de tela. */
    aviso,
    criar: (tarefa: DadosTarefa, status?: string) =>
      gravar(() => repositorioTarefas.criar({ ...tarefa, materiaId, ...(status && { status }) })),
    editar: (id: string, tarefa: DadosTarefa) =>
      gravar(() => repositorioTarefas.atualizar(id, tarefa)),
    excluir: (id: string) => gravar(() => repositorioTarefas.excluir(id)),
    apagarInvalidas: () => agir(() => repositorioTarefas.excluirInvalidas(materiaId)),
    personalizar: (novo: Quadro) =>
      gravar(async () => {
        const materia = await repositorioMaterias.personalizarQuadro(materiaId, novo);
        definirQuadro(quadroDe(materia));
      }),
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
        const { nome } = colunaDe(quadro, status);
        definirAviso(`“${tarefa.titulo}” movida para ${nome}, posição ${String(lugar)}.`);
      });
      // Só a última gravação devolve a tela ao banco; antes, apagaria um movimento ainda pendente.
      movimentosPendentes.current -= 1;
      if (movimentosPendentes.current === 0) definirEmGravacao(undefined);
    },
  };
}
