import { connect } from 'node:net';
import { resolveMx } from 'node:dns/promises';
import { criarAplicacao } from './aplicacao.ts';
import { abrirBanco } from './banco.ts';
import { abrirContas } from './contas.ts';
import { abrirCorreio } from './correio.ts';
import { chaveDkim, SELETOR } from './dkim.ts';

const env = (nome: string, padrao: string) => process.env[nome] ?? padrao;

const pasta = env('DATA_DIR', './dados');
const origem = env('APP_ORIGIN', 'https://grade.guaxim.com');
const dominio = env('MAIL_DOMAIN', 'guaxim.com');
const porta = Number(env('PORT', '8080'));
/** "host:porta" para entregar num servidor local em vez do MX (testes). */
const [hostTeste, portaTeste] = env('SMTP_DESTINO', '').split(':');

const banco = abrirBanco(pasta);
const dkim = chaveDkim(pasta);
const correio = abrirCorreio(banco, {
  dominio,
  remetente: env('MAIL_FROM', `grade@${dominio}`),
  privada: dkim.privada,
  destino: hostTeste ? { host: hostTeste, porta: Number(portaTeste) } : undefined,
});
const contas = await abrirContas(banco, correio, origem);
await contas.garantirContaDeTeste();

let emailSai = true;

criarAplicacao({
  contas,
  emailDisponivel: () => emailSai,
  estaticos: env('STATIC_DIR', './dist'),
  origem,
  folga: Number(env('FOLGA_LIMITES', '1')),
}).listen(porta, () => {
  console.log(`Grade na porta ${String(porta)}, em ${origem}`);
  console.log(`DKIM: registro TXT ${SELETOR}._domainkey.${dominio} = ${dkim.registro}`);
});

setInterval(() => void correio.processar(), 30_000).unref();

/** Sem a porta 25 não há entrega direta; confere de novo de tempos em tempos. */
async function testarPorta25() {
  let motivo = '';
  try {
    const [mx] = await resolveMx('gmail.com');
    await new Promise<void>((resolver, rejeitar) => {
      const socket = connect(25, mx?.exchange ?? '');
      socket.setTimeout(15_000, () => socket.destroy(new Error('tempo esgotado')));
      socket.once('data', () => {
        socket.end();
        resolver();
      });
      socket.once('error', rejeitar);
    });
  } catch (erro) {
    const { code, message } = erro as NodeJS.ErrnoException;
    motivo = code ?? message;
  }
  if (emailSai !== !motivo || !jaTestou) {
    console.log(motivo ? `Porta 25: BLOQUEADA (${motivo}).` : 'Porta 25: liberada.');
  }
  emailSai = !motivo;
  jaTestou = true;
}

let jaTestou = false;
if (!hostTeste) {
  void testarPorta25();
  setInterval(() => void testarPorta25(), 10 * 60_000).unref();
}
