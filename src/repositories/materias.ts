import { esquemaMateria, type Materia } from '@/models/materia';
import { esquemaQuadro, type Quadro } from '@/models/quadro';
import { moverTarefasDeEtapasRemovidas } from './etapas';
import { banco } from './banco';
import { ErroPersistencia, executar } from './erros';
import { compararTexto, type Lista, validarLista } from './leitura';

export const repositorioMaterias = {
  listar: (): Promise<Lista<Materia>> =>
    executar(async () =>
      validarLista(await banco.materias.toArray(), esquemaMateria, (a, b) =>
        compararTexto(a.nome, b.nome),
      ),
    ),

  /** undefined quando não existe; erro "dadoInvalido" quando o registro está corrompido. */
  obter: (id: string): Promise<Materia | undefined> =>
    executar(async () => {
      const registro = await banco.materias.get(id);
      return registro && esquemaMateria.parse(registro);
    }),

  criar: (dados: Omit<Materia, 'id'>): Promise<Materia> =>
    executar(async () => {
      const materia = esquemaMateria.parse({ ...dados, id: crypto.randomUUID() });
      await banco.materias.add(materia);
      return materia;
    }),

  atualizar: (id: string, mudancas: Partial<Omit<Materia, 'id'>>): Promise<Materia> =>
    executar(() =>
      banco.transaction('rw', banco.materias, async () => {
        const atual = await banco.materias.get(id);
        if (!atual) throw new ErroPersistencia('naoEncontrado');
        const materia = esquemaMateria.parse({ ...atual, ...mudancas, id });
        await banco.materias.put(materia);
        return materia;
      }),
    ),

  /** Grava o quadro; tarefas de etapas removidas vão para o fim da primeira. */
  personalizarQuadro: (id: string, quadro: Quadro): Promise<Materia> =>
    executar(() =>
      banco.transaction('rw', banco.materias, banco.tarefas, async () => {
        const atual = await banco.materias.get(id);
        if (!atual) throw new ErroPersistencia('naoEncontrado');
        const materia = esquemaMateria.parse({ ...atual, quadro: esquemaQuadro.parse(quadro) });
        await banco.materias.put(materia);
        await moverTarefasDeEtapasRemovidas(id, esquemaQuadro.parse(quadro));
        return materia;
      }),
    ),

  /** RN-001: exclui a matéria e tudo que é dela; ou sai tudo, ou nada. */
  excluir: (id: string): Promise<void> =>
    executar(() => banco.transaction('rw', banco.tables, () => excluirComItens([id]))),

  /** Quantos itens seriam apagados junto com os registros corrompidos. */
  contarItensDasInvalidas: (): Promise<number> =>
    executar(() =>
      banco.transaction('r', banco.tables, async () => {
        const chaves = await chavesInvalidas();
        let total = 0;
        for (const tabela of banco.tables) {
          if (tabela.name !== banco.materias.name) {
            total += await tabela.where('materiaId').anyOf(chaves).count();
          }
        }
        return total;
      }),
    ),

  /** Apaga os registros corrompidos, que não aparecem na lista, e tudo que é deles (RN-001). */
  excluirInvalidas: (): Promise<void> =>
    executar(() =>
      banco.transaction('rw', banco.tables, async () => {
        await excluirComItens(await chavesInvalidas());
      }),
    ),
};

const chavesInvalidas = () =>
  banco.materias
    .toCollection()
    .filter((registro) => !esquemaMateria.safeParse(registro).success)
    .primaryKeys();

/** Só dentro de uma transação que abrange todas as tabelas. */
async function excluirComItens(ids: string[]): Promise<void> {
  for (const tabela of banco.tables) {
    if (tabela.name !== banco.materias.name) {
      await tabela.where('materiaId').anyOf(ids).delete();
    }
  }
  await banco.materias.bulkDelete(ids);
}
