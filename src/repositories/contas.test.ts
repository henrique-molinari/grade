import { beforeEach, describe, expect, it, vi } from 'vitest';
import { limparArmazenamento } from './apoioTestesRascunhos';
import { repositorioContas } from './contas';
import { contaAtual, lerContas } from './sessao';

const id = (n: number) => `00000000-0000-4000-8000-00000000000${String(n)}`;

const servidorResponde = (conta: object, status = 200) =>
  vi.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json(conta, { status }));

async function entrarComo(n: number, email: string) {
  servidorResponde({ id: id(n), nome: 'Pessoa', email });
  await repositorioContas.entrar(email, 'senha-segura-1');
  return contaAtual()?.banco;
}

beforeEach(async () => {
  limparArmazenamento();
  // limparArmazenamento deixa a conta dos testes; aqui o aparelho começa sem nenhuma.
  servidorResponde({});
  await repositorioContas.sair();
  localStorage.removeItem('grade:contas');
});

describe('contas no aparelho', () => {
  it('a primeira conta fica com os dados que já existiam; as outras, com banco próprio', async () => {
    expect(await entrarComo(9, 'teste@grade.app')).toBe('grade-teste');
    expect(await entrarComo(1, 'ana@exemplo.com')).toBe('grade');
    expect(await entrarComo(2, 'bia@exemplo.com')).toBe(`grade-${id(2)}`);
    expect(await entrarComo(1, 'ana@exemplo.com')).toBe('grade');
  });

  it('adota a conta local antiga pelo e-mail e descarta o hash dela', async () => {
    localStorage.setItem(
      'grade:contas',
      JSON.stringify([
        { id: id(7), nome: 'Ana', email: 'ana@exemplo.com', sal: 's', hash: 'h', banco: 'grade-x' },
      ]),
    );
    expect(await entrarComo(1, 'ana@exemplo.com')).toBe('grade-x');
    expect(lerContas()).toHaveLength(1);
    expect(localStorage.getItem('grade:contas')).not.toContain('"hash"');
  });

  it('sem internet a sessão continua; recusada pelo servidor, termina', async () => {
    await entrarComo(1, 'ana@exemplo.com');
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('rede'));
    expect(await repositorioContas.sessaoValida()).toBe(true);
    servidorResponde({ erro: 'Entre de novo.' }, 401);
    expect(await repositorioContas.sessaoValida()).toBe(false);
    expect(contaAtual()).toBeNull();
  });

  it('mostra a mensagem do servidor e não entra', async () => {
    servidorResponde({ erro: 'E-mail ou senha incorretos.' }, 401);
    await expect(repositorioContas.entrar('ana@exemplo.com', 'x')).rejects.toThrow('incorretos');
    expect(contaAtual()).toBeNull();
  });
});
