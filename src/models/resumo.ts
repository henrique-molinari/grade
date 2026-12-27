import { esquemaId, LIMITES, textoObrigatorio, z } from './validacao';

export const esquemaResumo = z.strictObject({
  id: esquemaId,
  materiaId: esquemaId,
  titulo: textoObrigatorio('Título do resumo', LIMITES.tituloResumo),
  texto: z
    .string()
    .max(LIMITES.textoResumo, `Resumo: use no máximo ${String(LIMITES.textoResumo)} caracteres.`),
});

export type Resumo = z.infer<typeof esquemaResumo>;
