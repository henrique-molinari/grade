import type { Table } from 'dexie';
import type { z } from '@/models/validacao';
import { banco } from './banco';
import { ErroPersistencia, executar } from './erros';
import { type Lista, validarLista } from './leitura';

interface ItemDaMateria {
  id: string;
  materiaId: string;
}

/** Operações comuns às tabelas cujos registros pertencem a uma matéria. */
export function itensDaMateria<T extends ItemDaMateria>(
  tabela: Table<T, string>,
  esquema: z.ZodType<T>,
  comparar: (a: T, b: T) => number,
) {
  return {
    listar: (materiaId: string): Promise<Lista<T>> =>
      executar(async () =>
        validarLista(
          await tabela.where('materiaId').equals(materiaId).toArray(),
          esquema,
          comparar,
        ),
      ),

    /** undefined quando não existe; erro "dadoInvalido" quando o registro está corrompido. */
    obter: (id: string): Promise<T | undefined> =>
      executar(async () => {
        const registro = await tabela.get(id);
        return registro && esquema.parse(registro);
      }),

    criar: (dados: Omit<T, 'id'>): Promise<T> =>
      executar(() =>
        // RN-004, na mesma transação: evita item órfão se outra aba excluir a matéria.
        banco.transaction('rw', banco.materias, tabela, async () => {
          const item = esquema.parse({ ...dados, id: crypto.randomUUID() });
          if (!(await banco.materias.get(item.materiaId))) {
            throw new ErroPersistencia('materiaInexistente');
          }
          await tabela.add(item);
          return item;
        }),
      ),

    atualizar: (id: string, mudancas: Partial<Omit<T, 'id' | 'materiaId'>>): Promise<T> =>
      executar(() =>
        banco.transaction('rw', tabela, async () => {
          const atual = await tabela.get(id);
          if (!atual) throw new ErroPersistencia('naoEncontrado');
          const item = esquema.parse({ ...atual, ...mudancas, id, materiaId: atual.materiaId });
          await tabela.put(item);
          return item;
        }),
      ),

    excluir: (id: string): Promise<void> => executar(() => tabela.delete(id)),

    /** Apaga os registros corrompidos da matéria, que não aparecem na lista. */
    excluirInvalidos: (materiaId: string): Promise<void> =>
      executar(async () => {
        await tabela
          .where('materiaId')
          .equals(materiaId)
          .filter((registro) => !esquema.safeParse(registro).success)
          .delete();
      }),
  };
}
