// Regras das contas. Nada aqui sabe de HTTP.
import { randomUUID } from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import type { Correio } from './correio.ts';
import { conferirSenha, novaChave, protegerSenha, resumir } from './senhas.ts';

export const DIAS_SESSAO = 30;
const VALIDADE_TROCA_MS = 30 * 60_000;

export class Recusa extends Error {
  readonly status: number;
  constructor(status: number, mensagem: string) {
    super(mensagem);
    this.status = status;
  }
}

export interface Conta {
  id: string;
  nome: string;
  email: string;
}

const texto = (valor: unknown) => (typeof valor === 'string' ? valor : '');

export function lerEmail(valor: unknown): string {
  const email = texto(valor).trim().toLowerCase();
  // Sem espaços, quebras de linha nem <>: o endereço vai para comandos de e-mail.
  if (email.length > 254 || !/^[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(email)) {
    throw new Recusa(400, 'Informe um e-mail válido.');
  }
  return email;
}

function lerSenha(valor: unknown): string {
  const senha = texto(valor);
  if (senha.length < 8 || senha.length > 128) {
    throw new Recusa(400, 'Senha: use de 8 a 128 caracteres.');
  }
  return senha;
}

export async function abrirContas(banco: DatabaseSync, correio: Correio, origem: string) {
  // Comparada quando o e-mail não existe, para a resposta demorar o mesmo.
  const chamariz = await protegerSenha(novaChave());

  const porEmail = (email: string) =>
    banco.prepare('SELECT * FROM contas WHERE email = ?').get(email);

  const publica = (linha: Record<string, unknown>): Conta => ({
    id: String(linha.id),
    nome: String(linha.nome),
    email: String(linha.email),
  });

  const abrirSessao = (conta: string): string => {
    const chave = novaChave();
    const agora = Date.now();
    banco.prepare('DELETE FROM sessoes WHERE expira < ?').run(agora);
    banco
      .prepare('INSERT INTO sessoes (hash, conta, expira) VALUES (?, ?, ?)')
      .run(resumir(chave), conta, agora + DIAS_SESSAO * 24 * 60 * 60_000);
    return chave;
  };

  async function criar(nome: string, email: string, senha: string, fixa = false): Promise<Conta> {
    const hash = await protegerSenha(senha);
    if (porEmail(email)) throw new Recusa(409, 'Já existe uma conta com este e-mail.');
    const conta = { id: randomUUID(), nome, email };
    banco
      .prepare('INSERT INTO contas (id, nome, email, senha, fixa) VALUES (?, ?, ?, ?, ?)')
      .run(conta.id, nome, email, hash, fixa ? 1 : 0);
    return conta;
  }

  return {
    /** Conta de demonstração, de senha pública; ninguém troca a senha dela. */
    async garantirContaDeTeste(): Promise<void> {
      if (!porEmail('teste@grade.app')) {
        await criar('Estudante Teste', 'teste@grade.app', 'grade-teste-123', true);
      }
    },

    async cadastrar(dados: Record<string, unknown>) {
      const nome = texto(dados.nome).trim();
      if (!nome || nome.length > 60) throw new Recusa(400, 'Nome: use de 1 a 60 caracteres.');
      const conta = await criar(nome, lerEmail(dados.email), lerSenha(dados.senha));
      return { conta, chave: abrirSessao(conta.id) };
    },

    async entrar(dados: Record<string, unknown>) {
      const linha = porEmail(lerEmail(dados.email));
      const confere = await conferirSenha(
        texto(dados.senha).slice(0, 128),
        linha ? String(linha.senha) : chamariz,
      );
      if (!linha || !confere) throw new Recusa(401, 'E-mail ou senha incorretos.');
      const conta = publica(linha);
      return { conta, chave: abrirSessao(conta.id) };
    },

    daSessao(chave: string): Conta | null {
      const linha = banco
        .prepare(
          'SELECT c.* FROM sessoes s JOIN contas c ON c.id = s.conta WHERE s.hash = ? AND s.expira > ?',
        )
        .get(resumir(chave), Date.now());
      return linha ? publica(linha) : null;
    },

    sair(chave: string): void {
      banco.prepare('DELETE FROM sessoes WHERE hash = ?').run(resumir(chave));
    },

    /** Responde igual exista ou não a conta. */
    pedirTroca(dados: Record<string, unknown>): void {
      const linha = porEmail(lerEmail(dados.email));
      if (!linha || linha.fixa) return;
      const conta = publica(linha);
      const chave = novaChave();
      banco.prepare('DELETE FROM trocas WHERE conta = ? OR expira < ?').run(conta.id, Date.now());
      banco
        .prepare('INSERT INTO trocas (hash, conta, expira) VALUES (?, ?, ?)')
        .run(resumir(chave), conta.id, Date.now() + VALIDADE_TROCA_MS);
      correio.enfileirar(
        conta.email,
        'Troca de senha da Grade',
        `Olá, ${conta.nome}.\n\nPara escolher uma nova senha, abra o link abaixo em até 30 minutos:\n\n` +
          // A chave vai depois do #, que o navegador não envia ao servidor.
          `${origem}/redefinir#${chave}\n\nSe você não pediu a troca, ignore este e-mail.\n`,
        VALIDADE_TROCA_MS,
      );
    },

    /** Uma só vez por link; encerra todas as sessões da conta. */
    async trocar(dados: Record<string, unknown>): Promise<void> {
      const senha = lerSenha(dados.senha);
      const hash = resumir(texto(dados.chave));
      const achar = () =>
        banco.prepare('SELECT conta FROM trocas WHERE hash = ? AND expira > ?').get(hash, Date.now());
      const invalido = new Recusa(400, 'Este link não vale mais. Peça um novo.');
      if (!achar()) throw invalido;
      const protegida = await protegerSenha(senha);
      // Conferido de novo: o mesmo link pode ter sido usado durante a espera.
      const pedido = achar();
      if (!pedido) throw invalido;
      const conta = String(pedido.conta);
      banco.prepare('DELETE FROM trocas WHERE conta = ?').run(conta);
      banco.prepare('UPDATE contas SET senha = ? WHERE id = ?').run(protegida, conta);
      banco.prepare('DELETE FROM sessoes WHERE conta = ?').run(conta);
    },
  };
}

export type Contas = Awaited<ReturnType<typeof abrirContas>>;
