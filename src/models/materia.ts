import { CORES_MATERIA } from './cores';
import { esquemaQuadro } from './quadro';
import { esquemaId, LIMITES, textoObrigatorio, z } from './validacao';

export const esquemaMateria = z.strictObject({
  id: esquemaId,
  nome: textoObrigatorio('Nome da matéria', LIMITES.nomeMateria),
  cor: z.enum(
    CORES_MATERIA.map((cor) => cor.hex),
    'Escolha uma das cores disponíveis.',
  ),
  /** Ausente enquanto o quadro for o padrão. */
  quadro: esquemaQuadro.optional(),
});

export type Materia = z.infer<typeof esquemaMateria>;
