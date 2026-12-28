import { esquemaMateria } from '@/models/materia';
import { colunaDe, quadroDe } from '@/models/quadro';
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

  /** Cria na primeira etapa do quadro, ou na etapa pedida. */
  criar: (
    dados: Pick<Tarefa, 'materiaId' | 'titulo' | 'prazo' | 'descricao'> & { status?: string },
  ): Promise<Tarefa> =>
    executar(() =>
      banco.transaction('rw', banco.materias, banco.tarefas, async () => {
        const registro = await banco.materias.get(dados.materiaId);
        if (!registro) throw new ErroPersistencia('materiaInexistente');
        const quadro = quadroDe(esquemaMateria.parse(registro));
        const status = colunaDe(quadro, dados.status ?? '').id;
        const { itens } = await base.listar(dados.materiaId);
        return base.criar({ ...dados, status, ordem: ordemNoFim(itens, status) });
      }),
    ),

  atualizar: (
    id: string,
    mudancas: Partial<Pick<Tarefa, 'titulo' | 'prazo' | 'descricao'>>,
  ): Promise<Tarefa> => base.atualizar(id, mudancas),

  mover: (id: string, status: StatusTarefa, posicao: number): Promise<void> =>
    executar(() =>
      banco.transaction('rw', banco.materias, banco.tarefas, async () => {
        const registro = await banco.tarefas.get(id);
        if (!registro) throw new ErroPersistencia('naoEncontrado');
        const tarefa = esquemaTarefa.parse(registro);
        const materia = esquemaMateria.parse(await banco.materias.get(tarefa.materiaId));
        if (!quadroDe(materia).colunas.some((c) => c.id === status)) {
          throw new ErroPersistencia('dadoInvalido');
        }
        const { itens } = await base.listar(tarefa.materiaId);
        const coluna = moverTarefa(itens, tarefa, status, posicao);
        await banco.tarefas.bulkPut(coluna.map((item) => esquemaTarefa.parse(item)));
      }),
    ),
};
