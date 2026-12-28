import { type Bloco, esquemaBloco } from '@/models/bloco';
import { esquemaTarefa, type Tarefa } from '@/models/tarefa';
import type { z } from '@/models/validacao';
import { banco } from './banco';
import { executar } from './erros';

const validos = <T>(registros: unknown[], esquema: z.ZodType<T>): T[] =>
  registros.flatMap((registro) => {
    const resultado = esquema.safeParse(registro);
    return resultado.success ? [resultado.data] : [];
  });

export const repositorioPainel = {
  /** Itens de todas as matérias, para o resumo do início. */
  ler: (): Promise<{ tarefas: Tarefa[]; blocos: Bloco[]; questoes: number }> =>
    executar(async () => ({
      tarefas: validos(await banco.tarefas.toArray(), esquemaTarefa),
      blocos: validos(await banco.blocos.toArray(), esquemaBloco),
      questoes: await banco.questoes.count(),
    })),
};
