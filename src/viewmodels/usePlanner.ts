import { useCallback, useState } from 'react';
import { type Horario, seSobrepoem } from '@/models/bloco';
import { diaLocal, diasDaSemana, somarDias } from '@/models/semana';
import { repositorioBlocos } from '@/repositories/blocos';
import { repositorioTarefas } from '@/repositories/tarefas';
import { useConsulta } from './useConsulta';

export function usePlanner(materiaId: string) {
  const consulta = useCallback(async () => {
    const [blocos, tarefas] = await Promise.all([
      repositorioBlocos.listar(materiaId),
      repositorioTarefas.listar(materiaId),
    ]);
    return { blocos, tarefas: tarefas.itens };
  }, [materiaId]);
  const { dados, erro, falha, gravar, agir } = useConsulta(consulta);
  /** Semanas de distância da atual. */
  const [deslocamento, definirDeslocamento] = useState(0);

  const hoje = diaLocal(new Date());
  const blocos = dados?.blocos.itens;
  /** Há outro bloco no mesmo horário? "id" é o do próprio bloco, para não contar ele mesmo. */
  const sobrepoe = (horario: Horario, id?: string) =>
    blocos?.some((outro) => outro.id !== id && seSobrepoem(horario, outro)) ?? false;

  return {
    blocos,
    tarefas: dados?.tarefas ?? [],
    invalidos: dados?.blocos.invalidos ?? 0,
    erro,
    falha,
    hoje,
    dias: diasDaSemana(somarDias(hoje, deslocamento * 7)),
    semanaAtual: deslocamento === 0,
    semanaAnterior: () => {
      definirDeslocamento((atual) => atual - 1);
    },
    proximaSemana: () => {
      definirDeslocamento((atual) => atual + 1);
    },
    voltarParaAtual: () => {
      definirDeslocamento(0);
    },
    sobrepoe,
    criar: (horario: Horario) => gravar(() => repositorioBlocos.criar({ ...horario, materiaId })),
    editar: (id: string, horario: Horario) =>
      gravar(() => repositorioBlocos.atualizar(id, horario)),
    excluir: (id: string) => gravar(() => repositorioBlocos.excluir(id)),
    apagarInvalidos: () => agir(() => repositorioBlocos.excluirInvalidos(materiaId)),
  };
}
