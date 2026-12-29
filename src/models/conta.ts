import { esquemaId, textoObrigatorio, z } from './validacao';

export const SENHA_MINIMA = 8;

// RN-017
export const esquemaEmail = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email('Informe um e-mail válido.'));

export const esquemaSenha = z
  .string()
  .min(SENHA_MINIMA, `Senha: use pelo menos ${String(SENHA_MINIMA)} caracteres.`)
  .max(128, 'Senha: use no máximo 128 caracteres.');

export const esquemaNovaConta = z.strictObject({
  nome: textoObrigatorio('Nome', 60),
  email: esquemaEmail,
  senha: esquemaSenha,
});

/** Conta como o servidor a devolve. */
export const esquemaContaDoServidor = z.object({
  id: esquemaId,
  nome: textoObrigatorio('Nome', 60),
  email: esquemaEmail,
});

/** O que o aparelho lembra de cada conta: nunca a senha nem o hash. */
export const esquemaConta = esquemaContaDoServidor.extend({
  /** Nome do banco com os dados desta conta. */
  banco: z.string(),
});

export type ContaDoServidor = z.infer<typeof esquemaContaDoServidor>;
export type Conta = z.infer<typeof esquemaConta>;
export type NovaConta = z.infer<typeof esquemaNovaConta>;

/** Credenciais públicas, só para experimentar o aplicativo com dados de exemplo. */
export const CONTA_TESTE: NovaConta = {
  nome: 'Estudante Teste',
  email: 'teste@grade.app',
  senha: 'grade-teste-123',
};
