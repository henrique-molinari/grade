// Cópia síncrona em localStorage: é o que dá tempo de gravar quando a página está saindo.
import { esquemaRascunho, type RascunhoLocal } from '@/models/rascunho';

import { BANCO_ORIGINAL, nomeDoBanco } from './sessao';

// Separado por conta: limpar as órfãs de uma não pode apagar as cópias de outra.
const conta = nomeDoBanco();
const PREFIXO = conta === BANCO_ORIGINAL ? 'grade:rascunho:' : `grade:rascunho@${conta}:`;
const chaveDe = (resumoId: string, copia: string) => `${PREFIXO}${resumoId}:${copia}`;

function chavesDo(resumoId: string): string[] {
  const inicio = chaveDe(resumoId, '');
  return Object.keys(localStorage).filter((chave) => chave.startsWith(inicio));
}

function ler(chave: string): RascunhoLocal | undefined {
  try {
    return esquemaRascunho.parse(JSON.parse(localStorage.getItem(chave) ?? ''));
  } catch {
    // Cópia corrompida não serve para restaurar.
    localStorage.removeItem(chave);
    return undefined;
  }
}

export const repositorioRascunhos = {
  /** "copia" separa as edições do mesmo resumo em abas diferentes. false se não coube. */
  guardar(copia: string, rascunho: RascunhoLocal): boolean {
    const chave = chaveDe(rascunho.resumoId, copia);
    try {
      localStorage.setItem(chave, JSON.stringify(esquemaRascunho.parse(rascunho)));
      return true;
    } catch {
      // Sem espaço ou sem permissão: melhor nenhuma cópia do que uma antiga.
      try {
        localStorage.removeItem(chave);
      } catch {
        return false;
      }
      return false;
    }
  },

  /** Tira uma cópia guardada do resumo e a entrega a quem vai continuar a edição. */
  retirar(resumoId: string): RascunhoLocal | undefined {
    try {
      for (const chave of chavesDo(resumoId)) {
        const rascunho = ler(chave);
        if (rascunho) {
          localStorage.removeItem(chave);
          return rascunho;
        }
      }
    } catch {
      // Armazenamento bloqueado: não há o que restaurar.
    }
    return undefined;
  },

  remover(resumoId: string, copia: string): void {
    try {
      localStorage.removeItem(chaveDe(resumoId, copia));
    } catch {
      // Armazenamento bloqueado: não há cópia a apagar.
    }
  },

  /** Apaga as cópias de resumos que não existem mais. */
  removerOrfas(resumosExistentes: ReadonlySet<string>): void {
    try {
      for (const chave of Object.keys(localStorage)) {
        const [resumoId = ''] = chave.slice(PREFIXO.length).split(':');
        if (chave.startsWith(PREFIXO) && !resumosExistentes.has(resumoId)) {
          localStorage.removeItem(chave);
        }
      }
    } catch {
      // Armazenamento bloqueado: não há cópia a apagar.
    }
  },

  removerDoResumo(resumoId: string): void {
    try {
      for (const chave of chavesDo(resumoId)) localStorage.removeItem(chave);
    } catch {
      // Armazenamento bloqueado: não há cópia a apagar.
    }
  },
};
