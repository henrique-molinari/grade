// A conta vive no servidor; os dados de estudo, neste aparelho, um banco por conta.
import {
  CONTA_TESTE,
  type Conta,
  type ContaDoServidor,
  esquemaContaDoServidor,
  esquemaNovaConta,
  type NovaConta,
} from '@/models/conta';
import { dadosDeExemplo } from '@/models/exemplo';
import { diaLocal } from '@/models/semana';
import { Banco } from './banco';
import { ErroPersistencia, executar } from './erros';
import { BANCO_ORIGINAL, CHAVE_CONTAS, CHAVE_SESSAO, lerContas } from './sessao';

const BANCO_TESTE = 'grade-teste';

async function chamar(caminho: string, corpo?: unknown): Promise<unknown> {
  let resposta: Response;
  try {
    resposta = await fetch(caminho, {
      ...(corpo !== undefined && {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(corpo),
      }),
    });
  } catch (erro) {
    throw new ErroPersistencia('semServidor', { cause: erro });
  }
  if (resposta.status === 204) return undefined;
  const lido = (await resposta.json().catch(() => null)) as { erro?: string } | null;
  if (!resposta.ok) {
    throw new ErroPersistencia(lido?.erro ? 'recusado' : 'semServidor', { mensagem: lido?.erro });
  }
  return lido;
}

/** RN-016: escolhe o banco da conta neste aparelho e passa a usá-la. */
function lembrar(conta: ContaDoServidor): void {
  const contas = lerContas();
  // Pelo e-mail, herda os dados de uma conta criada quando o login era só local.
  const anterior =
    contas.find((c) => c.id === conta.id) ?? contas.find((c) => c.email === conta.email);
  const novo =
    conta.email === CONTA_TESTE.email
      ? BANCO_TESTE
      : contas.some((c) => c.banco === BANCO_ORIGINAL)
        ? `${BANCO_ORIGINAL}-${conta.id}`
        : BANCO_ORIGINAL;
  const atual: Conta = { ...conta, banco: anterior?.banco ?? novo };
  const outras = contas.filter((c) => c !== anterior);
  localStorage.setItem(CHAVE_CONTAS, JSON.stringify([...outras, atual]));
  localStorage.setItem(CHAVE_SESSAO, conta.id);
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

const esquecerSessao = () => {
  localStorage.removeItem(CHAVE_SESSAO);
};

export const repositorioContas = {
  cadastrar: (dados: NovaConta): Promise<void> =>
    executar(async () => {
      const conta = await chamar('/api/cadastrar', esquemaNovaConta.parse(dados));
      lembrar(esquemaContaDoServidor.parse(conta));
    }),

  entrar: (email: string, senha: string): Promise<void> =>
    executar(async () => {
      const conta = await chamar('/api/entrar', { email, senha });
      lembrar(esquemaContaDoServidor.parse(conta));
    }),

  /** Sai do aparelho mesmo sem conexão. */
  sair: async (): Promise<void> => {
    esquecerSessao();
    await chamar('/api/sair', {}).catch(() => undefined);
  },

  /** false só quando o servidor diz que a sessão não vale; sem internet, o app segue. */
  sessaoValida: async (): Promise<boolean> => {
    try {
      const resposta = await fetch('/api/eu');
      if (resposta.status !== 401) return true;
    } catch {
      return true;
    }
    esquecerSessao();
    return false;
  },

  pedirTrocaDeSenha: (email: string): Promise<void> =>
    executar(async () => {
      await chamar('/api/esqueci', { email });
    }),

  /** O servidor encerra as sessões da conta, então esta também é esquecida. */
  redefinirSenha: (chave: string, senha: string): Promise<void> =>
    executar(async () => {
      await chamar('/api/redefinir', { chave, senha });
      esquecerSessao();
    }),

  /** Dados de exemplo da conta de demonstração, neste aparelho. */
  prepararContaDeTeste: (): Promise<void> => executar(preencherExemplo),
};
