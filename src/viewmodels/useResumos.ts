import { useCallback } from 'react';
import { repositorioResumos } from '@/repositories/resumos';
import { descartar, separarCopia } from './rascunhos';
import { useConsulta } from './useConsulta';

export function useResumos(materiaId: string) {
  const consulta = useCallback(() => repositorioResumos.listar(materiaId), [materiaId]);
  const { dados, erro, falha, gravar, agir } = useConsulta(consulta);

  return {
    resumos: dados?.itens,
    invalidos: dados?.invalidos ?? 0,
    erro,
    falha,
    criar: (titulo: string, aoCriar: (id: string) => void) =>
      gravar(async () => {
        const resumo = await repositorioResumos.criar({ materiaId, titulo, texto: '' });
        aoCriar(resumo.id);
      }),
    renomear: (id: string, titulo: string) =>
      gravar(() => repositorioResumos.atualizar(id, { titulo })),
    excluir: (id: string) =>
      gravar(async () => {
        await repositorioResumos.excluir(id);
        descartar(id);
      }),
    /** Saída de um conflito entre abas, sem perder nenhum dos textos. */
    guardarCopia: (id: string, titulo: string) => agir(() => separarCopia(id, materiaId, titulo)),
    apagarInvalidos: () =>
      agir(async () => {
        await repositorioResumos.excluirInvalidos(materiaId);
        await repositorioResumos.limparCopiasOrfas();
      }),
  };
}
