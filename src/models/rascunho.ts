import { esquemaId, LIMITES, z } from './validacao';

/** Cópia do texto ainda não gravado de um resumo, guardada para sobreviver a uma recarga. */
export const esquemaRascunho = z.strictObject({
  resumoId: esquemaId,
  texto: z.string().max(LIMITES.textoResumo),
  /** "atualizadoEm" do resumo quando a edição partiu dele. */
  base: z.string().nullable(),
  /** Texto de uma gravação em andamento, que pode ter terminado sem a página saber. */
  enviado: z.string().nullable(),
});

export type RascunhoLocal = z.infer<typeof esquemaRascunho>;

/**
 * RN-012: o texto editado só substitui o gravado se o gravado ainda for aquele de onde a edição
 * partiu, ou um que ela mesma enviou.
 */
export function mudouPorFora(
  gravado: { texto: string; atualizadoEm?: string | undefined },
  edicao: Pick<RascunhoLocal, 'texto' | 'base' | 'enviado'>,
): boolean {
  const atual = gravado.atualizadoEm ?? null;
  return (
    atual !== edicao.base && gravado.texto !== edicao.texto && gravado.texto !== edicao.enviado
  );
}
