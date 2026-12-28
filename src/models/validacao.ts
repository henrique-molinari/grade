// Único lugar que importa o Zod direto (o lint garante): a configuração precisa valer antes de
// qualquer esquema ser criado. Sem "jitless", o Zod tenta usar Function, que a CSP bloqueia.
// eslint-disable-next-line no-restricted-imports
import { z } from 'zod';

z.config({ jitless: true, customError: () => 'Valor inválido.' });

export { z };

/** Tamanhos máximos: em caracteres, salvo indicação. */
export const LIMITES = {
  nomeMateria: 80,
  tituloTarefa: 200,
  descricaoTarefa: 2_000,
  tituloResumo: 200,
  textoResumo: 200_000,
  enunciado: 2_000,
  alternativa: 500,
  minAlternativas: 2,
  maxAlternativas: 5,
  questoesPorTentativa: 1_000,
  nomeAudio: 120,
  bytesAudio: 50 * 1024 * 1024,
  segundosAudio: 4 * 60 * 60,
  /** Todos os áudios somados; a cópia exportada precisa caber em bytesCopia. */
  bytesAudioTotal: 200 * 1024 * 1024,
  bytesCopia: 320 * 1024 * 1024,
  registrosPorTipoNaCopia: 100_000,
} as const;

export const esquemaId = z.uuid('Identificador inválido.');

/** Texto obrigatório, sem espaços nas pontas. */
export function textoObrigatorio(campo: string, maximo: number) {
  return z
    .string()
    .trim()
    .min(1, `${campo}: preencha este campo.`)
    .max(maximo, `${campo}: use no máximo ${String(maximo)} caracteres.`);
}
