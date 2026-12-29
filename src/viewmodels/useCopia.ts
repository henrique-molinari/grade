import { useState } from 'react';
import { type CopiaLida, repositorioCopia } from '@/repositories/copia';
import { mensagemDeErro } from './useConsulta';

/** Arquivo escolhido e validado, à espera da confirmação. */
export interface Analise {
  copia: CopiaLida;
  existentes: number;
}

export function useCopia() {
  const [ocupado, definirOcupado] = useState(false);
  const [aviso, definirAviso] = useState('');
  const [erro, definirErro] = useState<string>();
  const [analise, definirAnalise] = useState<Analise>();

  const executar = async <T>(acao: () => Promise<T>): Promise<T | undefined> => {
    definirOcupado(true);
    definirErro(undefined);
    definirAviso('');
    try {
      return await acao();
    } catch (falha) {
      definirErro(mensagemDeErro(falha));
      return undefined;
    } finally {
      definirOcupado(false);
    }
  };

  return {
    ocupado,
    aviso,
    erro,
    analise,
    /** Devolve o arquivo a baixar. */
    exportar: () =>
      executar(async () => {
        const { arquivo, naoReconhecidos } = await repositorioCopia.exportar();
        definirAviso(
          naoReconhecidos === 0
            ? 'Cópia gerada.'
            : `Cópia gerada. Registros corrompidos, guardados à parte e que não serão importados: ${String(naoReconhecidos)}.`,
        );
        return { arquivo, nome: `grade-${new Date().toISOString().slice(0, 10)}.json` };
      }),
    analisar: (arquivo: Blob) =>
      executar(async () => {
        const copia = await repositorioCopia.ler(arquivo);
        definirAnalise({ copia, existentes: await repositorioCopia.contarExistentes(copia) });
      }),
    importar: async (substituir: boolean): Promise<string | null> => {
      if (!analise) return null;
      try {
        const gravados = await repositorioCopia.importar(analise.copia, { substituir });
        definirAviso(`Importação concluída. Itens gravados: ${String(gravados)}.`);
        return null;
      } catch (falha) {
        return mensagemDeErro(falha);
      }
    },
    cancelar: () => {
      definirAnalise(undefined);
    },
  };
}
