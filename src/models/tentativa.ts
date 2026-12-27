import { esquemaId, LIMITES, z } from './validacao';

/** Resultado de uma rodada de prática de exercícios. */
export const esquemaTentativa = z
  .strictObject({
    id: esquemaId,
    materiaId: esquemaId,
    /** Instante em UTC, no formato de Date.toISOString(). */
    realizadaEm: z.iso.datetime({ precision: 3 }),
    total: z.int().min(1).max(LIMITES.questoesPorTentativa),
    acertos: z.int().nonnegative(),
  })
  // RN-008
  .refine((tentativa) => tentativa.acertos <= tentativa.total, {
    path: ['acertos'],
    error: 'Os acertos não podem passar do total de questões.',
  });

export type Tentativa = z.infer<typeof esquemaTentativa>;
