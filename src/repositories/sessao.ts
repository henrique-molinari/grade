// Contas e sessão em localStorage: precisam ser lidas na hora, antes de abrir o banco.
import { type Conta, esquemaConta } from '@/models/conta';

export const CHAVE_CONTAS = 'grade:contas';
export const CHAVE_SESSAO = 'grade:sessao';
export const BANCO_ORIGINAL = 'grade';

const lerTexto = (chave: string): string | null => {
  try {
    return localStorage.getItem(chave);
  } catch {
    return null;
  }
};

export function lerContas(): Conta[] {
  try {
    const registros = JSON.parse(lerTexto(CHAVE_CONTAS) ?? '[]') as unknown[];
    return registros.flatMap((registro) => {
      const resultado = esquemaConta.safeParse(registro);
      return resultado.success ? [resultado.data] : [];
    });
  } catch {
    return [];
  }
}

export function contaAtual(): Conta | null {
  const id = lerTexto(CHAVE_SESSAO);
  return lerContas().find((conta) => conta.id === id) ?? null;
}

/** Cada conta tem o seu banco. */
export function nomeDoBanco(): string {
  return contaAtual()?.banco ?? BANCO_ORIGINAL;
}

/** Trocar de conta recarrega a página, para nada da anterior ficar em memória. */
export const pagina = {
  recarregar: (): void => {
    window.location.reload();
  },
  irAoInicio: (): void => {
    window.location.assign('/');
  },
};

/** Avisa quando outra aba entra ou sai. */
export function observarSessao(aoMudar: () => void): () => void {
  const ouvir = (evento: StorageEvent) => {
    if (evento.key === CHAVE_SESSAO) aoMudar();
  };
  window.addEventListener('storage', ouvir);
  return () => {
    window.removeEventListener('storage', ouvir);
  };
}
