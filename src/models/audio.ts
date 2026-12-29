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

const ascii = (bytes: Uint8Array, inicio: number, fim: number) =>
  String.fromCharCode(...bytes.subarray(inicio, fim));

/** Bytes do começo do arquivo que bastam para reconhecer a assinatura. */
export const BYTES_DA_ASSINATURA = 64;

const ASSINATURAS: Record<string, (b: Uint8Array) => boolean> = {
  webm: (b) =>
    ascii(b, 0, 4) === '\x1aE\xdf\xa3' && ascii(b, 4, BYTES_DA_ASSINATURA).includes('webm'),
  ogg: (b) => ascii(b, 0, 4) === 'OggS',
  mp4: (b) => ascii(b, 4, 8) === 'ftyp',
  'x-m4a': (b) => ascii(b, 4, 8) === 'ftyp',
  // Etiqueta ID3 ou sincronismo de quadro MPEG com camada válida.
  mpeg: (b) =>
    ascii(b, 0, 3) === 'ID3' ||
    (b[0] === 0xff && (Number(b[1]) & 0xe0) === 0xe0 && (Number(b[1]) & 0x06) !== 0),
  aac: (b) => b[0] === 0xff && (Number(b[1]) & 0xf6) === 0xf0,
  wav: (b) => ascii(b, 0, 4) === 'RIFF' && ascii(b, 8, 12) === 'WAVE',
  'x-wav': (b) => ascii(b, 0, 4) === 'RIFF' && ascii(b, 8, 12) === 'WAVE',
};

/** RN-013: o começo do arquivo precisa ser do formato que o tipo declara. */
export function conteudoConfere(mime: string, inicio: Uint8Array): boolean {
  const formato = /^audio\/([\w-]+)/.exec(mime)?.[1] ?? '';
  return ASSINATURAS[formato]?.(inicio) ?? false;
}

/** Formatos para gravar, em ordem de preferência. */
export const FORMATOS_DE_GRAVACAO = [
  'audio/webm;codecs=opus',
  'audio/webm',
  'audio/ogg;codecs=opus',
  'audio/mp4',
];

/** RN-014: quanto uma gravação nova ainda pode ocupar, dado o total já guardado. */
export function espacoParaGravar(usado: number): number {
  return Math.max(0, Math.min(LIMITES.bytesAudio, LIMITES.bytesAudioTotal - usado));
}

/** RN-014: os áudios somados não podem passar deste total. */
export function passaDoTeto(total: number): boolean {
  return total > LIMITES.bytesAudioTotal;
}

/** Perto do teto: hora de avisar. */
export function pertoDoTeto(usado: number): boolean {
  return usado >= LIMITES.bytesAudioTotal * 0.8;
}
