import assert from 'node:assert/strict';
import { createVerify, createPublicKey, createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { type AddressInfo, createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { criarAplicacao } from '../src/aplicacao.ts';
import { abrirBanco } from '../src/banco.ts';
import { abrirContas } from '../src/contas.ts';
import { abrirCorreio } from '../src/correio.ts';
import { chaveDkim } from '../src/dkim.ts';

const pasta = mkdtempSync(join(tmpdir(), 'grade-'));
const estaticos = join(pasta, 'dist');
mkdirSync(estaticos);
writeFileSync(join(estaticos, 'index.html'), '<p>app</p>');
writeFileSync(join(pasta, 'segredo.txt'), 'nao pode sair');

// Servidor de e-mail de mentira: guarda o que recebe.
const recebidas: string[] = [];
const smtp = createServer((socket) => {
  let dados: string | null = null;
  socket.write('220 ola\r\n');
  socket.on('data', (parte) => {
    const texto = parte.toString();
    if (dados !== null) {
      dados += texto;
      if (dados.endsWith('\r\n.\r\n')) {
        recebidas.push(dados.slice(0, -5));
        dados = null;
        socket.write('250 ok\r\n');
      }
    } else if (texto.startsWith('DATA')) {
      dados = '';
      socket.write('354 manda\r\n');
    } else {
      socket.write('250 ok\r\n');
    }
  });
});
await new Promise<void>((pronto) => smtp.listen(0, pronto));

const banco = abrirBanco(pasta);
const dkim = chaveDkim(pasta);
const origem = 'https://grade.guaxim.com';
const correio = abrirCorreio(banco, {
  dominio: 'guaxim.com',
  remetente: 'grade@guaxim.com',
  privada: dkim.privada,
  destino: { host: '127.0.0.1', porta: (smtp.address() as AddressInfo).port },
});
const contas = await abrirContas(banco, correio, origem);
const app = criarAplicacao({ contas, estaticos, origem });
await new Promise<void>((pronto) => app.listen(0, pronto));
const base = `http://localhost:${String((app.address() as AddressInfo).port)}`;

after(() => {
  app.close();
  smtp.close();
  banco.close();
  rmSync(pasta, { recursive: true, force: true });
});

const pedir = (caminho: string, corpo: object, extra: Record<string, string> = {}) =>
  fetch(base + caminho, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: origem, ...extra },
    body: JSON.stringify(corpo),
  });
const sessaoDe = (resposta: Response) => (resposta.headers.get('set-cookie') ?? '').split(';')[0]!;
const eu = (cookie: string) => fetch(`${base}/api/eu`, { headers: { cookie } });

const ana = { nome: 'Ana', email: 'Ana@Exemplo.com', senha: 'senha-segura-1' };

async function esperarEmail(): Promise<string> {
  for (let i = 0; i < 100 && recebidas.length === 0; i++) {
    await new Promise((r) => setTimeout(r, 20));
  }
  const mensagem = recebidas.shift();
  assert.ok(mensagem, 'nenhum e-mail chegou');
  return mensagem;
}

test('cadastra, guarda só o hash e protege a sessão', async () => {
  const resposta = await pedir('/api/cadastrar', ana);
  assert.equal(resposta.status, 200);
  const cabecalho = resposta.headers.get('set-cookie') ?? '';
  assert.match(cabecalho, /HttpOnly; Secure; SameSite=Strict/);
  assert.equal(((await (await eu(sessaoDe(resposta))).json()) as { email: string }).email, 'ana@exemplo.com');

  const linha = banco.prepare('SELECT senha FROM contas').get()!;
  assert.match(String(linha.senha), /^scrypt\$131072\$/);
  assert.ok(!String(linha.senha).includes(ana.senha));
  assert.equal((await pedir('/api/cadastrar', ana)).status, 409);
  assert.equal((await pedir('/api/entrar', { ...ana, senha: 'errada-123' })).status, 401);
});

test('troca a senha pelo link do e-mail, uma vez só, e encerra as sessões', async () => {
  const antiga = sessaoDe(await pedir('/api/entrar', ana));
  assert.equal((await pedir('/api/esqueci', { email: 'ninguem@exemplo.com' })).status, 204);
  assert.equal((await pedir('/api/esqueci', ana)).status, 204);

  const mensagem = await esperarEmail();
  assert.equal(recebidas.length, 0, 'conta inexistente não recebe nada');
  const [cabecalhos = '', corpo = ''] = mensagem.split('\r\n\r\n');
  const texto = Buffer.from(corpo.replaceAll('\r\n', ''), 'base64').toString();
  const chave = /redefinir#([\w-]+)/.exec(texto)?.[1] ?? '';
  assert.ok(texto.includes(`${origem}/redefinir#`));

  // A assinatura DKIM confere com a chave publicada no registro.
  const linhas = cabecalhos.split('\r\n').map((l) => l.split(/: (.*)/) as [string, string]);
  const assinatura = linhas[0]![1];
  const canonico = (n: string, v: string) => `${n.toLowerCase()}:${v.replace(/\s+/g, ' ').trim()}`;
  const assinado = [
    ...linhas.slice(1).map(([n, v]) => `${canonico(n, v)}\r\n`),
    canonico('DKIM-Signature', assinatura.replace(/b=[^;]*$/, 'b=')),
  ].join('');
  const publica = createPublicKey({
    key: Buffer.from(dkim.registro.split('p=')[1]!, 'base64'),
    format: 'der',
    type: 'spki',
  });
  assert.ok(
    createVerify('RSA-SHA256').update(assinado).verify(publica, assinatura.split('b=').at(-1)!, 'base64'),
  );
  const hashCorpo = createHash('sha256').update(corpo.replace(/(\r\n)*$/, '\r\n')).digest('base64');
  assert.ok(assinatura.includes(`bh=${hashCorpo};`));

  const nova = { chave, senha: 'outra-senha-2' };
  assert.equal((await pedir('/api/redefinir', nova)).status, 204);
  assert.equal((await pedir('/api/redefinir', nova)).status, 400);
  assert.equal((await eu(antiga)).status, 401);
  assert.equal((await pedir('/api/entrar', ana)).status, 401);
  assert.equal((await pedir('/api/entrar', { ...ana, senha: nova.senha })).status, 200);
});

test('recusa outra origem e não sai da pasta do app', async () => {
  const resposta = await pedir('/api/entrar', ana, { origin: 'https://outro.example' });
  assert.equal(resposta.status, 403);
  const fora = await fetch(`${base}/%2e%2e%2fsegredo.txt`);
  assert.equal(await fora.text(), '<p>app</p>');
});

test('limita pedidos de troca para o mesmo e-mail', async () => {
  recebidas.length = 0;
  for (let i = 0; i < 6; i++) await pedir('/api/esqueci', ana);
  await new Promise((r) => setTimeout(r, 500));
  assert.ok(recebidas.length <= 3);
});

test('sem como enviar e-mail, avisa em vez de fingir que enviou', async () => {
  const semEmail = criarAplicacao({ contas, estaticos, origem, emailDisponivel: () => false });
  await new Promise<void>((pronto) => semEmail.listen(0, pronto));
  const resposta = await fetch(
    `http://localhost:${String((semEmail.address() as AddressInfo).port)}/api/esqueci`,
    {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: origem },
      body: JSON.stringify({ email: 'ninguem@exemplo.com' }),
    },
  );
  assert.equal(resposta.status, 503);
  semEmail.close();
});
