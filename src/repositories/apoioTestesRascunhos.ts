// Só para testes: acesso direto às cópias locais, que fora dos repositórios o lint proíbe.
import type { RascunhoLocal } from '@/models/rascunho';

export const limparArmazenamento = () => {
  localStorage.clear();
};

export const gravarCopiaCrua = (chave: string, valor: string) => {
  localStorage.setItem(chave, valor);
};

/** Textos guardados nas cópias locais. */
export const textosDasCopias = () =>
  Object.keys(localStorage)
    .filter((chave) => chave.startsWith('grade:rascunho:'))
    .map((chave) => (JSON.parse(localStorage.getItem(chave) ?? '') as RascunhoLocal).texto);

export const contarCopias = () => textosDasCopias().length;
