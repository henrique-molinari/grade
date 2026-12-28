import { beforeEach, describe, expect, it } from 'vitest';
import { limparArmazenamento } from './apoioTestesRascunhos';
import { repositorioContas } from './contas';
import { contaAtual, lerContas } from './sessao';

const ana = { nome: 'Ana', email: 'Ana@Exemplo.com', senha: 'senha-segura-1' };

beforeEach(() => {
  limparArmazenamento();
  // limparArmazenamento deixa a conta dos testes; aqui o aparelho começa sem nenhuma.
  repositorioContas.sair();
  localStorage.removeItem('grade:contas');
});

describe('contas', () => {
  it('a primeira conta herda o que já havia; as outras ganham banco próprio', async () => {
    await repositorioContas.prepararContaDeTeste();
    await repositorioContas.cadastrar(ana);
    expect(contaAtual()?.banco).toBe('grade');
    await repositorioContas.cadastrar({ ...ana, email: 'bia@exemplo.com' });
    expect(contaAtual()?.banco).toMatch(/^grade-/);
    expect(new Set(lerContas().map((conta) => conta.banco)).size).toBe(3);
  });

  it('não grava a senha, ignora caixa no e-mail e recusa repetido', async () => {
    await repositorioContas.cadastrar(ana);
    expect(JSON.stringify(localStorage)).not.toContain(ana.senha);
    await expect(repositorioContas.cadastrar(ana)).rejects.toThrow('Já existe uma conta');
    repositorioContas.sair();
    await expect(repositorioContas.entrar(ana.email, 'errada-123')).rejects.toThrow('incorretos');
    await repositorioContas.entrar(' ana@exemplo.com ', ana.senha);
    expect(contaAtual()?.nome).toBe('Ana');
  });
});
