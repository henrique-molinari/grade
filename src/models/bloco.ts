import { esquemaId, z } from './validacao';

/** Horário local HH:MM com dois dígitos, então a ordem do texto é a ordem do tempo. */
const esquemaHorario = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Informe um horário entre 00:00 e 23:59.');

/** RN-007: o horário termina depois de começar, no mesmo dia. */
export function terminaDepois({ inicio, fim }: { inicio: string; fim: string }): boolean {
  return fim > inicio;
}

/** Bloco semanal de estudo no planner. */
export const esquemaBloco = z
  .strictObject({
    id: esquemaId,
    materiaId: esquemaId,
    /** 0 é domingo e 6 é sábado, como em Date.getDay(). */
    diaSemana: z.int().min(0).max(6),
    inicio: esquemaHorario,
    fim: esquemaHorario,
  })
  .refine((bloco) => terminaDepois(bloco), {
    path: ['fim'],
    error: 'O fim precisa ser depois do início.',
  });

export type Bloco = z.infer<typeof esquemaBloco>;
export type Horario = Pick<Bloco, 'diaSemana' | 'inicio' | 'fim'>;

/** RN-009: no mesmo dia, um começa antes de o outro terminar; encostar não conta. */
export function seSobrepoem(a: Horario, b: Horario): boolean {
  return a.diaSemana === b.diaSemana && a.inicio < b.fim && b.inicio < a.fim;
}
