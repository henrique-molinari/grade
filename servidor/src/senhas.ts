// Senhas com scrypt: lento e caro em memória de propósito, com sal próprio por conta.
import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';

const N = 2 ** 17;
const R = 8;
const P = 1;

function derivar(senha: string, sal: Buffer, n: number, r: number, p: number): Promise<Buffer> {
  return new Promise((resolver, rejeitar) => {
    scrypt(senha, sal, 32, { N: n, r, p, maxmem: 256 * n * r }, (erro, chave) => {
      if (erro) rejeitar(erro);
      else resolver(chave);
    });
  });
}

export async function protegerSenha(senha: string): Promise<string> {
  const sal = randomBytes(16);
  const chave = await derivar(senha, sal, N, R, P);
  return ['scrypt', N, R, P, sal.toString('base64'), chave.toString('base64')].join('$');
}

export async function conferirSenha(senha: string, guardada: string): Promise<boolean> {
  const [, n, r, p, sal = '', hash = ''] = guardada.split('$');
  const esperada = Buffer.from(hash, 'base64');
  const chave = await derivar(senha, Buffer.from(sal, 'base64'), Number(n), Number(r), Number(p));
  return chave.length === esperada.length && timingSafeEqual(chave, esperada);
}

export const novaChave = (): string => randomBytes(32).toString('base64url');

/** Chaves de sessão e de troca só são guardadas assim. */
export const resumir = (chave: string): string => createHash('sha256').update(chave).digest('hex');
