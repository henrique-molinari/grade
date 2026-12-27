// Exportação e importação de todos os dados.
import { type Audio, esquemaAudio, passaDoTeto } from '@/models/audio';
import { esquemaBloco } from '@/models/bloco';
import { esquemaCopia, FORMATO_COPIA, TIPOS_DA_COPIA, VERSAO_COPIA } from '@/models/copia';
import { esquemaMateria, type Materia } from '@/models/materia';
import { esquemaQuestao } from '@/models/questao';
import { esquemaResumo } from '@/models/resumo';
import { esquemaTarefa } from '@/models/tarefa';
import { esquemaTentativa } from '@/models/tentativa';
import { LIMITES, type z } from '@/models/validacao';
import { bytesGuardados, conferirConteudo } from './audios';
import { banco } from './banco';
import { ErroPersistencia, executar } from './erros';

type Tipo = (typeof TIPOS_DA_COPIA)[number];
export type Contagem = Record<Tipo, number>;

interface Registro {
  id: string;
  materiaId?: string;
}

/** Conteúdo de um arquivo já validado, pronto para gravar. */
export type CopiaLida = Record<Tipo, Registro[]> & { materias: Materia[]; audios: Audio[] };

const ESQUEMAS: Record<Tipo, z.ZodType> = {
  materias: esquemaMateria,
  tarefas: esquemaTarefa,
  resumos: esquemaResumo,
  blocos: esquemaBloco,
  questoes: esquemaQuestao,
  tentativas: esquemaTentativa,
  audios: esquemaAudio,
};

const tabela = (tipo: Tipo) => banco.table<Registro, string>(tipo);

async function paraBase64(blob: Blob): Promise<string> {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let binario = '';
  // Em partes: passar o arquivo inteiro como argumentos estoura a pilha.
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binario += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binario);
}

function deBase64(texto: string): Uint8Array<ArrayBuffer> {
  let binario: string;
  try {
    binario = atob(texto);
  } catch (erro) {
    throw new ErroPersistencia('copiaInvalida', { cause: erro });
  }
  const bytes = new Uint8Array(binario.length);
  for (let i = 0; i < binario.length; i++) bytes[i] = binario.charCodeAt(i);
  return bytes;
}

/** Um registro corrompido como está, com o arquivo (se houver) em base64. */
async function cru(registro: unknown): Promise<unknown> {
  if (typeof registro !== 'object' || registro === null) return registro;
  const campos = await Promise.all(
    Object.entries(registro).map(async ([nome, valor]) => [
      nome,
      valor instanceof Blob ? await paraBase64(valor) : (valor as unknown),
    ]),
  );
  return Object.fromEntries(campos) as unknown;
}

function lerJson(texto: string): unknown {
  try {
    return JSON.parse(texto);
  } catch (erro) {
    throw new ErroPersistencia('copiaInvalida', { cause: erro });
  }
}

/** Quais itens do arquivo já existem neste navegador. */
async function existentes(tipo: Tipo, itens: Registro[]): Promise<Set<string>> {
  const atuais = await tabela(tipo).bulkGet(itens.map((item) => item.id));
  return new Set(atuais.flatMap((atual) => (atual ? [atual.id] : [])));
}

export const repositorioCopia = {
  /**
   * Todos os dados num arquivo JSON. Registros corrompidos, e itens sem matéria válida, vão à
   * parte em "naoReconhecidos".
   */
  exportar: (agora = new Date()): Promise<{ arquivo: Blob; naoReconhecidos: number }> =>
    executar(async () => {
      const lidos = await banco.transaction('r', banco.tables, () =>
        Promise.all(TIPOS_DA_COPIA.map((tipo) => tabela(tipo).toArray())),
      );
      const materias = new Set<string>();
      const sobras: unknown[] = [];
      const cabecalho = JSON.stringify({
        formato: FORMATO_COPIA,
        versao: VERSAO_COPIA,
        exportadoEm: agora.toISOString(),
      });
      // Em pedaços, para não montar um único texto com todos os áudios.
      const partes = [cabecalho.slice(0, -1)];
      for (const [posicao, tipo] of TIPOS_DA_COPIA.entries()) {
        partes.push(`,"${tipo}":[`);
        let quantidade = 0;
        for (const registro of lidos[posicao] ?? []) {
          const resultado = ESQUEMAS[tipo].safeParse(registro);
          const dono = registro.materiaId;
          if (!resultado.success || (tipo !== 'materias' && !materias.has(dono ?? ''))) {
            sobras.push({ tabela: tipo, registro: await cru(registro) });
            continue;
          }
          let item = resultado.data as object;
          if (tipo === 'materias') materias.add(registro.id);
          if (tipo === 'audios') {
            const { blob, ...audio } = item as Audio;
            item = { ...audio, dados: await paraBase64(blob) };
          }
          partes.push((quantidade === 0 ? '' : ',') + JSON.stringify(item));
          quantidade++;
        }
        // Os mesmos limites de ler(): não entregar uma cópia que depois seria recusada.
        if (quantidade > LIMITES.registrosPorTipoNaCopia) {
          throw new ErroPersistencia('exportacaoComRegistrosDemais');
        }
        partes.push(']');
      }
      partes.push(`,"naoReconhecidos":${JSON.stringify(sobras)}}`);
      const arquivo = new Blob(partes, { type: 'application/json' });
      if (arquivo.size > LIMITES.bytesCopia) throw new ErroPersistencia('exportacaoGrande');
      return {
        arquivo,
        naoReconhecidos: sobras.length,
      };
    }),

  /** Lê e valida o arquivo inteiro; nada é gravado aqui. */
  ler: (arquivo: Blob): Promise<CopiaLida> =>
    executar(async () => {
      if (arquivo.size > LIMITES.bytesCopia) throw new ErroPersistencia('copiaGrande');
      const resultado = esquemaCopia.safeParse(lerJson(await arquivo.text()));
      if (!resultado.success) {
        const [problema] = resultado.error.issues;
        const onde = problema?.path.length ? ` (em ${problema.path.join('.')})` : '';
        throw new ErroPersistencia('copiaInvalida', {
          mensagem: `Arquivo recusado: ${problema?.message ?? 'conteúdo inválido.'}${onde}`,
          cause: resultado.error,
        });
      }
      const { materias, tarefas, resumos, blocos, questoes, tentativas } = resultado.data;
      const audios: Audio[] = [];
      for (const { dados, ...audio } of resultado.data.audios) {
        const blob = new Blob([deBase64(dados)], { type: audio.mime });
        await conferirConteudo(blob);
        audios.push(esquemaAudio.parse({ ...audio, blob }));
      }
      return { materias, tarefas, resumos, blocos, questoes, tentativas, audios };
    }),

  contarExistentes: (copia: CopiaLida): Promise<number> =>
    executar(async () => {
      let total = 0;
      for (const tipo of TIPOS_DA_COPIA) total += (await existentes(tipo, copia[tipo])).size;
      return total;
    }),

  /**
   * RN-015: tudo numa transação. O que já existe só é substituído quando pedido; nada do que
   * está só neste navegador é apagado. Devolve quantos itens foram gravados.
   */
  importar: (copia: CopiaLida, { substituir }: { substituir: boolean }): Promise<number> =>
    executar(() =>
      banco.transaction('rw', banco.tables, async () => {
        let gravados = 0;
        for (const tipo of TIPOS_DA_COPIA) {
          const jaHa = substituir ? undefined : await existentes(tipo, copia[tipo]);
          const itens = copia[tipo].filter((item) => !jaHa?.has(item.id));
          await tabela(tipo).bulkPut(itens);
          gravados += itens.length;
        }
        // O teto é conferido já com o resultado: se passar, a transação inteira é desfeita.
        if (copia.audios.length > 0 && passaDoTeto(await bytesGuardados())) {
          throw new ErroPersistencia('limiteAudio');
        }
        return gravados;
      }),
    ),
};
