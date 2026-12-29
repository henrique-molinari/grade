// Entrega direta ao servidor de e-mail do destinatário (porta 25), sem intermediário.
import { resolveMx } from 'node:dns/promises';
import { connect, type Socket } from 'node:net';
import { connect as conectarTls } from 'node:tls';

const PRAZO_MS = 20_000;

export class FalhaSmtp extends Error {
  /** true quando insistir não adianta (resposta 5xx). */
  readonly definitiva: boolean;
  constructor(mensagem: string, definitiva = false) {
    super(mensagem);
    this.definitiva = definitiva;
  }
}

/** Lê respostas completas (a última linha tem espaço depois do código). */
function leitor(socket: Socket) {
  let acumulado = '';
  let esperando: ((erro: Error | null, resposta: string) => void) | undefined;
  const entregar = () => {
    const fim = /(^|\r\n)\d{3} [^\r\n]*\r\n/.exec(acumulado);
    if (!fim || !esperando) return;
    const resposta = acumulado.slice(0, fim.index + fim[0].length);
    acumulado = acumulado.slice(resposta.length);
    const avisar = esperando;
    esperando = undefined;
    avisar(null, resposta);
  };
  const falhar = (erro: Error) => {
    esperando?.(erro, '');
    esperando = undefined;
  };
  socket.setTimeout(PRAZO_MS, () => socket.destroy(new FalhaSmtp('tempo esgotado')));
  socket.on('data', (parte: Buffer) => {
    acumulado += parte.toString('utf8');
    if (acumulado.length > 65_536) socket.destroy(new FalhaSmtp('resposta grande demais'));
    entregar();
  });
  socket.on('error', falhar);
  socket.on('close', () => {
    falhar(new FalhaSmtp('conexão encerrada'));
  });
  return () =>
    new Promise<string>((resolver, rejeitar) => {
      esperando = (erro, resposta) => {
        if (erro) rejeitar(erro);
        else resolver(resposta);
      };
      entregar();
    });
}

export interface Envio {
  de: string;
  para: string;
  mensagem: string;
  /** Nome com que este servidor se apresenta. */
  nome: string;
  /** Só para testes: entrega num servidor local em vez do MX. */
  destino?: { host: string; porta: number } | undefined;
}

export async function entregar({ de, para, mensagem, nome, destino }: Envio): Promise<void> {
  const dominio = para.slice(para.lastIndexOf('@') + 1);
  const host =
    destino?.host ?? (await resolveMx(dominio)).sort((a, b) => a.priority - b.priority)[0]?.exchange;
  if (!host) throw new FalhaSmtp(`${dominio} não recebe e-mail`, true);

  let socket: Socket = connect(destino?.porta ?? 25, host);
  let ler = leitor(socket);
  const esperar = async (codigo: string) => {
    const resposta = await ler();
    if (!resposta.startsWith(codigo)) {
      const linha = resposta.split('\r\n')[0] ?? '';
      throw new FalhaSmtp(linha.slice(0, 200), linha.startsWith('5'));
    }
    return resposta;
  };
  const dizer = async (comando: string, codigo: string) => {
    socket.write(`${comando}\r\n`);
    return esperar(codigo);
  };

  try {
    await esperar('220');
    const recursos = await dizer(`EHLO ${nome}`, '250');
    if (/^250[ -]STARTTLS/im.test(recursos)) {
      await dizer('STARTTLS', '220');
      const simples = socket;
      simples.removeAllListeners('data');
      socket = conectarTls({ socket: simples, servername: host });
      ler = leitor(socket);
      await dizer(`EHLO ${nome}`, '250');
    } else if (!destino) {
      // O link de troca de senha não viaja sem criptografia.
      throw new FalhaSmtp(`${host} não oferece conexão cifrada`);
    }
    await dizer(`MAIL FROM:<${de}>`, '250');
    await dizer(`RCPT TO:<${para}>`, '250');
    await dizer('DATA', '354');
    await dizer(`${mensagem.replace(/^\./gm, '..')}\r\n.`, '250');
    socket.write('QUIT\r\n');
  } finally {
    socket.end();
  }
}
