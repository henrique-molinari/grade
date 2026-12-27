import { esquemaId, LIMITES, textoObrigatorio, z } from './validacao';

/** Lista fechada de formatos; aceita o sufixo de codecs que o gravador do navegador informa. */
const FORMATO_AUDIO =
  /^audio\/(webm|ogg|mp4|mpeg|aac|wav|x-wav|x-m4a)(; ?codecs="?[\w.,+-]{1,40}"?)?$/;

export const esquemaAudio = z
  .strictObject({
    id: esquemaId,
    materiaId: esquemaId,
    nome: textoObrigatorio('Nome do áudio', LIMITES.nomeAudio),
    blob: z.instanceof(Blob, { error: 'Arquivo de áudio inválido.' }),
    mime: z.string().regex(FORMATO_AUDIO, 'Formato de áudio não aceito.'),
    /** Em segundos. */
    duracao: z
      .number()
      .positive('O áudio está vazio.')
      .max(LIMITES.segundosAudio, 'O áudio passa do limite de 4 horas.'),
    /** Em bytes. */
    tamanho: z
      .int()
      .positive('O áudio está vazio.')
      .max(LIMITES.bytesAudio, 'O áudio passa do limite de 50 MB.'),
  })
  .refine((audio) => audio.mime === audio.blob.type && audio.tamanho === audio.blob.size, {
    path: ['blob'],
    error: 'Os dados do áudio não conferem com o arquivo.',
  });

export type Audio = z.infer<typeof esquemaAudio>;
