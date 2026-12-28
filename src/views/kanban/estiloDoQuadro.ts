import type { CSSProperties } from 'react';
import { corDoTextoSobre } from '@/models/cores';
import type { CoresDoQuadro } from '@/models/quadro';

/**
 * Variáveis de CSS com as cores escolhidas. Fundo escolhido sem cor de texto ganha o texto que
 * se lê melhor sobre ele.
 */
export function estiloDoFundo(
  nome: 'etapa' | 'cartao',
  fundo: string | undefined,
  texto?: string,
): CSSProperties {
  const sobre = texto ?? (fundo ? corDoTextoSobre(fundo) : undefined);
  return { [`--${nome}-fundo`]: fundo, [`--${nome}-texto`]: sobre };
}

export function estiloDoCartao(cores: CoresDoQuadro = {}): CSSProperties {
  return {
    ...estiloDoFundo('cartao', cores.fundoCartao),
    '--cor-titulo': cores.titulo,
    '--cor-descricao': cores.descricao,
    '--cor-prazo': cores.prazo,
  } as CSSProperties;
}
