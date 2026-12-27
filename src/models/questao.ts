import { esquemaId, LIMITES, textoObrigatorio, z } from './validacao';

export const esquemaQuestao = z
  .strictObject({
    id: esquemaId,
    materiaId: esquemaId,
    enunciado: textoObrigatorio('Enunciado', LIMITES.enunciado),
    alternativas: z
      .array(textoObrigatorio('Alternativa', LIMITES.alternativa))
      .min(
        LIMITES.minAlternativas,
        `Use pelo menos ${String(LIMITES.minAlternativas)} alternativas.`,
      )
      .max(
        LIMITES.maxAlternativas,
        `Use no máximo ${String(LIMITES.maxAlternativas)} alternativas.`,
      )
      // RN-006: duas iguais deixariam mais de uma resposta certa.
      .refine((lista) => new Set(lista).size === lista.length, 'Há alternativas repetidas.'),
    /** RN-005: posição da alternativa certa; guardar uma só posição garante exatamente uma correta. */
    correta: z.int('Marque a alternativa correta.').nonnegative('Marque a alternativa correta.'),
  })
  .refine((questao) => questao.correta < questao.alternativas.length, {
    path: ['correta'],
    error: 'Marque a alternativa correta.',
  });

export type Questao = z.infer<typeof esquemaQuestao>;

/** Posição escolhida em cada questão, pelo id. */
export type Respostas = Readonly<Record<string, number>>;

/** RN-011: cada questão vale um acerto quando a alternativa escolhida é a correta. */
export function acertou(questao: Questao, respostas: Respostas): boolean {
  return respostas[questao.id] === questao.correta;
}

export function contarAcertos(questoes: Questao[], respostas: Respostas): number {
  return questoes.filter((questao) => acertou(questao, respostas)).length;
}
