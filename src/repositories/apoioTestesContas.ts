// Só para testes: entra com uma conta sem passar pela tela, usando o banco original.
import { CHAVE_CONTAS, CHAVE_SESSAO } from './sessao';

export const CONTA_DE_TESTE_AUTOMATIZADO = {
  id: '00000000-0000-4000-8000-000000000000',
  nome: 'Ana',
  email: 'ana@exemplo.com',
  sal: '',
  hash: '',
  banco: 'grade',
};

export function entrarNosTestes(): void {
  localStorage.setItem(CHAVE_CONTAS, JSON.stringify([CONTA_DE_TESTE_AUTOMATIZADO]));
  localStorage.setItem(CHAVE_SESSAO, CONTA_DE_TESTE_AUTOMATIZADO.id);
}
