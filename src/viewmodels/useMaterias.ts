import { useCallback } from 'react';
import type { Materia } from '@/models/materia';
import { pedirPersistencia } from '@/repositories/armazenamento';
import { repositorioMaterias } from '@/repositories/materias';
import { repositorioResumos } from '@/repositories/resumos';
import { descartar } from './rascunhos';
import { useConsulta } from './useConsulta';

export type DadosMateria = Omit<Materia, 'id'>;

export function useMaterias() {
  const consulta = useCallback(async () => {
    const materias = await repositorioMaterias.listar();
    const itensLigados =
      materias.invalidos > 0 ? await repositorioMaterias.contarItensDasInvalidas() : 0;
    return { ...materias, itensLigados };
  }, []);
  const { dados, erro, falha, gravar, agir } = useConsulta(consulta);

  return {
    materias: dados?.itens,
    invalidas: dados?.invalidos ?? 0,
    itensDasInvalidas: dados?.itensLigados ?? 0,
    erro,
    falha,
    criar: (materia: DadosMateria) =>
      gravar(async () => {
        await repositorioMaterias.criar(materia);
        // Depois do primeiro dado gravado; alguns navegadores perguntam à pessoa.
        void pedirPersistencia();
      }),
    editar: (id: string, materia: DadosMateria) =>
      gravar(() => repositorioMaterias.atualizar(id, materia)),
    excluir: (id: string) =>
      gravar(async () => {
        const resumos = await repositorioResumos.listar(id);
        await repositorioMaterias.excluir(id);
        resumos.itens.forEach((resumo) => {
          descartar(resumo.id);
        });
      }),
    apagarInvalidas: () =>
      agir(async () => {
        await repositorioMaterias.excluirInvalidas();
        await repositorioResumos.limparCopiasOrfas();
      }),
  };
}
