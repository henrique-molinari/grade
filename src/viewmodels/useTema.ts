import { useSyncExternalStore } from 'react';
import { repositorioPreferencias, type Tema } from '@/repositories/preferencias';

const PREFERE_ESCURO = '(prefers-color-scheme: dark)';
const ouvintes = new Set<() => void>();
let escolhido: Tema | null = null;

const sistema = () =>
  typeof window.matchMedia === 'function' ? window.matchMedia(PREFERE_ESCURO) : undefined;

const atual = (): Tema => escolhido ?? (sistema()?.matches ? 'escuro' : 'claro');

function aplicar() {
  const tema = atual();
  document.documentElement.dataset.tema = tema;
  for (const meta of document.querySelectorAll('meta[name="theme-color"]')) {
    meta.setAttribute('content', tema === 'escuro' ? '#1a1a22' : '#ffffff');
  }
  ouvintes.forEach((avisar) => {
    avisar();
  });
}

/** Chamado antes da primeira renderização, para a tela não piscar no tema errado. */
export function iniciarTema(): void {
  escolhido = repositorioPreferencias.tema();
  sistema()?.addEventListener('change', aplicar);
  aplicar();
}

function assinar(avisar: () => void) {
  ouvintes.add(avisar);
  return () => ouvintes.delete(avisar);
}

export function useTema() {
  const tema = useSyncExternalStore(assinar, atual);
  return {
    tema,
    alternar: () => {
      escolhido = tema === 'escuro' ? 'claro' : 'escuro';
      repositorioPreferencias.guardarTema(escolhido);
      aplicar();
    },
  };
}
