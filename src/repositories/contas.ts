import {
  CONTA_TESTE,
  type Conta,
  esquemaConta,
  esquemaNovaConta,
  type NovaConta,
} from '@/models/conta';
import { dadosDeExemplo } from '@/models/exemplo';
import { diaLocal } from '@/models/semana';
import { Banco } from './banco';
import { ErroPersistencia, executar } from './erros';
import { BANCO_ORIGINAL, CHAVE_CONTAS, CHAVE_SESSAO, lerContas } from './sessao';

const BANCO_TESTE = 'grade-teste';
const ITERACOES = 600_000;

const paraTexto = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes));
const paraBytes = (texto: string) => Uint8Array.from(atob(texto), (letra) => letra.charCodeAt(0));

async function derivar(senha: string, sal: string): Promise<string> {
  const chave = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(senha),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: paraBytes(sal), iterations: ITERACOES },
    chave,
    256,
  );
  return paraTexto(new Uint8Array(bits));
}

async function criarConta(dados: NovaConta, banco?: string): Promise<Conta> {
  const { nome, email, senha } = esquemaNovaConta.parse(dados);
  const sal = paraTexto(crypto.getRandomValues(new Uint8Array(16)));
  const hash = await derivar(senha, sal);
  // Lido depois da espera: outra aba pode ter cadastrado enquanto isso.
  const contas = lerContas();
  if (contas.some((conta) => conta.email === email)) throw new ErroPersistencia('emailEmUso');
  const id = crypto.randomUUID();
  // RN-016: a primeira conta herda o que já havia no aparelho antes de existir login.
  const herda = !contas.some((conta) => conta.banco === BANCO_ORIGINAL);
  const conta = esquemaConta.parse({
    id,
    nome,
    email,
    sal,
    hash,
    banco: banco ?? (herda ? BANCO_ORIGINAL : `${BANCO_ORIGINAL}-${id}`),
  });
  localStorage.setItem(CHAVE_CONTAS, JSON.stringify([...contas, conta]));
  return conta;
}

async function preencherExemplo(): Promise<void> {
  const banco = new Banco(BANCO_TESTE);
  try {
    await banco.transaction('rw', banco.tables, async () => {
      if ((await banco.materias.count()) > 0) return;
      const exemplo = dadosDeExemplo(diaLocal(new Date()), () => crypto.randomUUID());
      await banco.materias.bulkAdd(exemplo.materias);
      await banco.tarefas.bulkAdd(exemplo.tarefas);
      await banco.blocos.bulkAdd(exemplo.blocos);
      await banco.resumos.bulkAdd(exemplo.resumos);
      await banco.questoes.bulkAdd(exemplo.questoes);
    });
  } finally {
    banco.close();
  }
}

export const repositorioContas = {
  cadastrar: (dados: NovaConta): Promise<void> =>
    executar(async () => {
      const conta = await criarConta(dados);
      localStorage.setItem(CHAVE_SESSAO, conta.id);
    }),

  /** A mesma mensagem para e-mail desconhecido e senha errada. */
  entrar: (email: string, senha: string): Promise<void> =>
    executar(async () => {
      const procurado = email.trim().toLowerCase();
      const conta = lerContas().find((item) => item.email === procurado);
      if (!conta) throw new ErroPersistencia('credenciais');
      if ((await derivar(senha, conta.sal)) !== conta.hash) {
        throw new ErroPersistencia('credenciais');
      }
      localStorage.setItem(CHAVE_SESSAO, conta.id);
    }),

  sair: (): void => {
    localStorage.removeItem(CHAVE_SESSAO);
  },

  /** Cria, se ainda não houver, a conta de demonstração com dados de exemplo. */
  prepararContaDeTeste: (): Promise<void> =>
    executar(async () => {
      if (!lerContas().some((conta) => conta.email === CONTA_TESTE.email)) {
        await criarConta(CONTA_TESTE, BANCO_TESTE);
        await preencherExemplo();
      }
    }),
};
