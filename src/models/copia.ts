// Formato do arquivo de exportação. Tudo que vem dele é entrada não confiável.
import { esquemaBloco } from './bloco';
import { esquemaMateria } from './materia';
import { esquemaQuestao } from './questao';
import { esquemaResumo } from './resumo';
import { esquemaTarefa } from './tarefa';
import { esquemaTentativa } from './tentativa';
import { esquemaId, LIMITES, z } from './validacao';

export const FORMATO_COPIA = 'grade';
export const VERSAO_COPIA = 1;

/** Tabelas, na ordem em que aparecem no arquivo e nos resumos mostrados à pessoa. */
export const TIPOS_DA_COPIA = [
  'materias',
  'tarefas',
  'resumos',
  'blocos',
  'questoes',
  'tentativas',
  'audios',
] as const;

const lista = <T extends z.ZodType>(item: T) =>
  z.array(item).max(LIMITES.registrosPorTipoNaCopia, 'Há registros demais no arquivo.');

/** O áudio viaja com o conteúdo em base64; o resto é conferido depois de decodificar. */
const esquemaAudioExportado = z.strictObject({
  id: esquemaId,
  materiaId: esquemaId,
  nome: z.string(),
  mime: z.string().max(100),
  duracao: z.number(),
  tamanho: z.int(),
  dados: z
    .string()
    .max(Math.ceil(LIMITES.bytesAudio / 3) * 4, 'Um áudio passa do limite de 50 MB.'),
});

export const esquemaCopia = z
  .strictObject({
    formato: z.literal(FORMATO_COPIA, 'Este arquivo não é uma cópia do Grade.'),
    versao: z.literal(VERSAO_COPIA, 'A cópia é de uma versão que este aplicativo não lê.'),
    exportadoEm: z.iso.datetime({ precision: 3 }),
    materias: lista(esquemaMateria),
    tarefas: lista(esquemaTarefa),
    resumos: lista(esquemaResumo),
    blocos: lista(esquemaBloco),
    questoes: lista(esquemaQuestao),
    tentativas: lista(esquemaTentativa),
    audios: lista(esquemaAudioExportado),
    /** Registros corrompidos, guardados só para conferência: a importação os ignora. */
    naoReconhecidos: z.array(z.unknown()).optional(),
  })
  .superRefine((copia, contexto) => {
    const materias = new Set(copia.materias.map((materia) => materia.id));
    for (const tipo of TIPOS_DA_COPIA) {
      const itens: { id: string; materiaId?: string }[] = copia[tipo];
      if (new Set(itens.map((item) => item.id)).size !== itens.length) {
        contexto.addIssue({ code: 'custom', message: 'Há identificadores repetidos.' });
      }
      if (itens.some((item) => item.materiaId !== undefined && !materias.has(item.materiaId))) {
        contexto.addIssue({ code: 'custom', message: 'Há itens de uma matéria que não veio.' });
      }
    }
  });
