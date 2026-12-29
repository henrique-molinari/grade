// Assinatura DKIM (RFC 6376), relaxed/relaxed com RSA-SHA256.
import { createHash, createPublicKey, createSign, generateKeyPairSync } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export const SELETOR = 'grade';

export function chaveDkim(pasta: string): { privada: string; registro: string } {
  const arquivo = join(pasta, 'dkim.pem');
  if (!existsSync(arquivo)) {
    const { privateKey } = generateKeyPairSync('rsa', {
      modulusLength: 2048,
      privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
      publicKeyEncoding: { type: 'spki', format: 'pem' },
    });
    writeFileSync(arquivo, privateKey, { mode: 0o600 });
  }
  const privada = readFileSync(arquivo, 'utf8');
  const publica = createPublicKey(privada).export({ type: 'spki', format: 'der' });
  return { privada, registro: `v=DKIM1; k=rsa; p=${publica.toString('base64')}` };
}

const cabecalhoCanonico = (nome: string, valor: string) =>
  `${nome.toLowerCase()}:${valor.replace(/\r\n/g, '').replace(/[ \t]+/g, ' ').trim()}`;

const corpoCanonico = (corpo: string) =>
  corpo
    .split('\r\n')
    .map((linha) => linha.replace(/[ \t]+/g, ' ').replace(/ $/, ''))
    .join('\r\n')
    .replace(/(\r\n)*$/, '\r\n');

export function assinar(
  cabecalhos: [string, string][],
  corpo: string,
  dominio: string,
  privada: string,
): string {
  const hashCorpo = createHash('sha256').update(corpoCanonico(corpo)).digest('base64');
  const nomes = cabecalhos.map(([nome]) => nome).join(':');
  const valor = `v=1; a=rsa-sha256; c=relaxed/relaxed; d=${dominio}; s=${SELETOR}; h=${nomes}; bh=${hashCorpo}; b=`;
  const assinado = [
    ...cabecalhos.map(([nome, texto]) => `${cabecalhoCanonico(nome, texto)}\r\n`),
    cabecalhoCanonico('DKIM-Signature', valor),
  ].join('');
  return valor + createSign('RSA-SHA256').update(assinado).sign(privada, 'base64');
}
