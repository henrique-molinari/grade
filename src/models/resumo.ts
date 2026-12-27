import { esquemaId, LIMITES, textoObrigatorio, z } from './validacao';

export const esquemaResumo = z.strictObject({
  id: esquemaId,
  materiaId: esquemaId,
  titulo: textoObrigatorio('Título do resumo', LIMITES.tituloResumo),
  texto: z
    .string()
    .max(LIMITES.textoResumo, `Resumo: use no máximo ${String(LIMITES.textoResumo)} caracteres.`),
  /** Quando o texto foi gravado pela última vez, para perceber mudança vinda de outra aba. */
  atualizadoEm: z.iso.datetime({ precision: 3 }).optional(),
});

export type Resumo = z.infer<typeof esquemaResumo>;
