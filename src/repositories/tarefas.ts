import {
  compararTarefas,
  esquemaTarefa,
  moverTarefa,
  ordemNoFim,
  type StatusTarefa,
  type Tarefa,
} from '@/models/tarefa';
import { banco } from './banco';
import { ErroPersistencia, executar } from './erros';
import { itensDaMateria } from './itensDaMateria';

const base = itensDaMateria(banco.tarefas, esquemaTarefa, compararTarefas);

export const repositorioTarefas = {
  /** Todas as colunas juntas, por ordem crescente. */
  listar: base.listar,
  excluir: base.excluir,
  excluirInvalidas: base.excluirInvalidos,

  /** Cria na coluna "a fazer". */
  criar: (dados: Pick<Tarefa, 'materiaId' | 'titulo' | 'prazo'>): Promise<Tarefa> =>
    executar(() =>
      banco.transaction('rw', banco.materias, banco.tarefas, async () => {
        const { itens } = await base.listar(dados.materiaId);
        return base.criar({ ...dados, status: 'aFazer', ordem: ordemNoFim(itens, 'aFazer') });
      }),
    ),

  atualizar: (id: string, mudancas: Partial<Pick<Tarefa, 'titulo' | 'prazo'>>): Promise<Tarefa> =>
    base.atualizar(id, mudancas),

  mover: (id: string, status: StatusTarefa, posicao: number): Promise<void> =>
    executar(() =>
      banco.transaction('rw', banco.tarefas, async () => {
        const registro = await banco.tarefas.get(id);
        if (!registro) throw new ErroPersistencia('naoEncontrado');
        const tarefa = esquemaTarefa.parse(registro);
        const { itens } = await base.listar(tarefa.materiaId);
        const coluna = moverTarefa(itens, tarefa, status, posicao);
        await banco.tarefas.bulkPut(coluna.map((item) => esquemaTarefa.parse(item)));
      }),
    ),
};
