// HTTP: /api para as contas e o restante é o aplicativo compilado.
import { createReadStream, statSync } from 'node:fs';
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { extname, join, normalize, sep } from 'node:path';
import { type Contas, DIAS_SESSAO, lerEmail, Recusa } from './contas.ts';

const TIPOS: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.webmanifest': 'application/manifest+json',
};

const SEGURANCA = {
  'content-security-policy': "frame-ancestors 'none'",
  'x-content-type-options': 'nosniff',
  'strict-transport-security': 'max-age=31536000',
  'permissions-policy': 'microphone=(self), camera=(), geolocation=()',
  'referrer-policy': 'no-referrer',
};

const COOKIE = '__Host-sessao';

function limite(maximo: number, janela: number) {
  const contagens = new Map<string, { quantos: number; ate: number }>();
  return (chave: string): boolean => {
    const agora = Date.now();
    if (contagens.size > 10_000) contagens.clear();
    const atual = contagens.get(chave);
    if (!atual || atual.ate < agora) {
      contagens.set(chave, { quantos: 1, ate: agora + janela });
      return true;
    }
    return ++atual.quantos <= maximo;
  };
}

async function lerJson(pedido: IncomingMessage): Promise<Record<string, unknown>> {
  const partes: Buffer[] = [];
  let tamanho = 0;
  for await (const parte of pedido) {
    tamanho += (parte as Buffer).length;
    if (tamanho > 10_000) throw new Recusa(413, 'Pedido grande demais.');
    partes.push(parte as Buffer);
  }
  try {
    const corpo: unknown = JSON.parse(Buffer.concat(partes).toString('utf8'));
    if (typeof corpo === 'object' && corpo !== null) return corpo as Record<string, unknown>;
  } catch {
    // cai na recusa abaixo
  }
  throw new Recusa(400, 'Pedido inválido.');
}

function responder(resposta: ServerResponse, status: number, corpo?: unknown) {
  resposta.writeHead(status, {
    ...SEGURANCA,
    'content-type': 'application/json',
    'cache-control': 'no-store',
  });
  resposta.end(corpo === undefined ? undefined : JSON.stringify(corpo));
}

const cookie = (chave: string, segundos: number) =>
  `${COOKIE}=${chave}; Path=/; Max-Age=${String(segundos)}; HttpOnly; Secure; SameSite=Strict`;

const chaveDaSessao = (pedido: IncomingMessage) =>
  new RegExp(`(?:^|; )${COOKIE}=([\\w-]+)`).exec(pedido.headers.cookie ?? '')?.[1] ?? '';

export interface Opcoes {
  contas: Contas;
  /** Pasta do aplicativo compilado. */
  estaticos: string;
  origem: string;
  /** false quando se sabe que nenhum e-mail sai daqui. */
  emailDisponivel?: () => boolean;
  /** Multiplica os limites de uso, para os testes. */
  folga?: number;
}

export function criarAplicacao({
  contas,
  estaticos,
  origem,
  emailDisponivel = () => true,
  folga = 1,
}: Opcoes) {
  const porQuem = limite(30 * folga, 15 * 60_000);
  const porEmail = limite(10 * folga, 15 * 60_000);
  const trocasPorEmail = limite(3 * folga, 60 * 60_000);

  function arquivo(pedido: IncomingMessage, resposta: ServerResponse, caminho: string) {
    if (pedido.method !== 'GET' && pedido.method !== 'HEAD') throw new Recusa(405, 'Use GET.');
    const relativo = normalize(decodeURIComponent(caminho)).replace(/^[/\\]+/, '');
    let alvo = join(estaticos, relativo);
    const dentro = alvo.startsWith(normalize(estaticos + sep));
    if (!dentro || !statSync(alvo, { throwIfNoEntry: false })?.isFile()) {
      // Arquivo com hash que não existe é 404; o resto é uma rota do aplicativo.
      if (caminho.startsWith('/assets/')) throw new Recusa(404, 'Não encontrado.');
      alvo = join(estaticos, 'index.html');
    }
    const cache = caminho.startsWith('/assets/')
      ? 'public, max-age=31536000, immutable'
      : caminho === '/sw.js'
        ? 'no-store'
        : 'no-cache';
    resposta.writeHead(200, {
      ...SEGURANCA,
      'content-type': TIPOS[extname(alvo)] ?? 'application/octet-stream',
      'cache-control': cache,
    });
    if (pedido.method === 'HEAD') resposta.end();
    else createReadStream(alvo).pipe(resposta);
  }

  async function atender(pedido: IncomingMessage, resposta: ServerResponse) {
    const [caminho = '/'] = (pedido.url ?? '/').split('?');
    if (!caminho.startsWith('/api/')) {
      arquivo(pedido, resposta, caminho);
      return;
    }
    const chave = chaveDaSessao(pedido);

    if (caminho === '/api/eu' && pedido.method === 'GET') {
      const conta = contas.daSessao(chave);
      if (!conta) throw new Recusa(401, 'Entre de novo.');
      responder(resposta, 200, conta);
      return;
    }

    if (pedido.method !== 'POST') throw new Recusa(405, 'Use POST.');
    // Só o próprio aplicativo pede mudanças: outro site não passa por aqui.
    if (pedido.headers.origin !== origem) throw new Recusa(403, 'Origem não permitida.');
    if (!pedido.headers['content-type']?.startsWith('application/json')) {
      throw new Recusa(415, 'Envie JSON.');
    }
    const quem =
      String(pedido.headers['cf-connecting-ip'] ?? '') || (pedido.socket.remoteAddress ?? '');
    if (!porQuem(quem)) throw new Recusa(429, 'Muitas tentativas. Espere alguns minutos.');
    const corpo = await lerJson(pedido);

    const entrarCom = ({ conta, chave: nova }: Awaited<ReturnType<Contas['entrar']>>) => {
      resposta.setHeader('set-cookie', cookie(nova, DIAS_SESSAO * 24 * 60 * 60));
      responder(resposta, 200, conta);
    };

    if (caminho === '/api/cadastrar') {
      entrarCom(await contas.cadastrar(corpo));
    } else if (caminho === '/api/entrar') {
      if (!porEmail(lerEmail(corpo.email))) {
        throw new Recusa(429, 'Muitas tentativas. Espere alguns minutos.');
      }
      entrarCom(await contas.entrar(corpo));
    } else if (caminho === '/api/sair') {
      contas.sair(chave);
      resposta.setHeader('set-cookie', cookie('', 0));
      responder(resposta, 204);
    } else if (caminho === '/api/esqueci') {
      // Vale para qualquer endereço, então não revela quem tem conta.
      if (!emailDisponivel()) {
        throw new Recusa(503, 'O envio de e-mail está indisponível no momento.');
      }
      // Passou do limite: responde igual, sem enviar.
      if (trocasPorEmail(lerEmail(corpo.email))) contas.pedirTroca(corpo);
      responder(resposta, 204);
    } else if (caminho === '/api/redefinir') {
      await contas.trocar(corpo);
      responder(resposta, 204);
    } else {
      throw new Recusa(404, 'Não encontrado.');
    }
  }

  return createServer((pedido, resposta) => {
    atender(pedido, resposta).catch((erro: unknown) => {
      if (resposta.headersSent) {
        resposta.end();
      } else if (erro instanceof Recusa) {
        responder(resposta, erro.status, { erro: erro.message });
      } else {
        console.error('Falha ao atender:', erro instanceof Error ? erro.name : 'desconhecida');
        responder(resposta, 500, { erro: 'Falha no servidor.' });
      }
    });
  });
}
