import { mudouPorFora, type RascunhoLocal } from '@/models/rascunho';
import { esquemaResumo, type Resumo } from '@/models/resumo';
import { banco } from './banco';
import { ErroPersistencia, executar } from './erros';
import { itensDaMateria } from './itensDaMateria';
import { compararTexto } from './leitura';
import { repositorioRascunhos } from './rascunhosLocais';

const base = itensDaMateria(banco.resumos, esquemaResumo, (a, b) =>
  compararTexto(a.titulo, b.titulo),
);

export const repositorioResumos = {
  ...base,

  limparCopiasOrfas: (): Promise<void> =>
    executar(async () => {
      const ids = await banco.resumos.toCollection().primaryKeys();
      repositorioRascunhos.removerOrfas(new Set(ids));
    }),

  /** RN-012: grava o texto, a não ser que outra aba o tenha mudado; aí devolve null. */
  salvarTexto: (
    id: string,
    edicao: Pick<RascunhoLocal, 'texto' | 'base'>,
  ): Promise<Resumo | null> =>
    executar(() =>
      banco.transaction('rw', banco.resumos, async () => {
        const registro = await banco.resumos.get(id);
        if (!registro) throw new ErroPersistencia('naoEncontrado');
        const atual = esquemaResumo.parse(registro);
        if (mudouPorFora(atual, { ...edicao, enviado: null })) return null;
        // Sempre depois da anterior, mesmo no mesmo milissegundo ou com o relógio atrasado.
        const anterior = atual.atualizadoEm ? Date.parse(atual.atualizadoEm) + 1 : 0;
        const atualizadoEm = new Date(Math.max(Date.now(), anterior)).toISOString();
        const resumo = esquemaResumo.parse({ ...atual, texto: edicao.texto, atualizadoEm });
        await banco.resumos.put(resumo);
        return resumo;
      }),
    ),
};
