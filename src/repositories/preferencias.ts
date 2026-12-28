export type Tema = 'claro' | 'escuro';

const CHAVE_TEMA = 'grade:tema';

export const repositorioPreferencias = {
  /** null enquanto a pessoa não escolher: vale o tema do sistema. */
  tema(): Tema | null {
    try {
      const valor = localStorage.getItem(CHAVE_TEMA);
      return valor === 'claro' || valor === 'escuro' ? valor : null;
    } catch {
      return null;
    }
  },

  guardarTema(tema: Tema): void {
    try {
      localStorage.setItem(CHAVE_TEMA, tema);
    } catch {
      // Armazenamento bloqueado: a escolha vale só até recarregar.
    }
  },
};
