import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { pertoDoTeto } from '@/models/audio';
import { repositorioAudios } from '@/repositories/audios';
import {
  assinarGravador,
  assinarSalvos,
  descartarGravacao,
  iniciarGravacao,
  lerGravador,
  pararGravacao,
  sairDaGravacao,
  salvarDeNovo,
} from './gravador';
import { useConsulta } from './useConsulta';

export function useAudios(materiaId: string) {
  const consulta = useCallback(async () => {
    const [audios, usado] = await Promise.all([
      repositorioAudios.listar(materiaId),
      repositorioAudios.usoTotal(),
    ]);
    return { ...audios, usado };
  }, [materiaId]);
  const { dados, erro, falha, gravar, agir, recarregar } = useConsulta(consulta);
  const gravador = useSyncExternalStore(assinarGravador, lerGravador);

  useEffect(() => assinarSalvos(() => void recarregar()), [recarregar]);
  useEffect(() => sairDaGravacao, [materiaId]);

  return {
    audios: dados?.itens,
    invalidos: dados?.invalidos ?? 0,
    usado: dados?.usado ?? 0,
    pertoDoLimite: pertoDoTeto(dados?.usado ?? 0),
    erro,
    falha,
    gravador,
    iniciar: () => void iniciarGravacao(materiaId),
    parar: pararGravacao,
    salvarDeNovo,
    descartar: descartarGravacao,
    renomear: (id: string, nome: string) => gravar(() => repositorioAudios.renomear(id, nome)),
    excluir: (id: string) => gravar(() => repositorioAudios.excluir(id)),
    apagarInvalidos: () => agir(() => repositorioAudios.excluirInvalidos(materiaId)),
  };
}
