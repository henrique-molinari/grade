// Cria uma conta no servidor de teste e guarda a sessão para os testes começarem dentro do app.
import { writeFileSync, mkdirSync } from 'node:fs';
import { request } from '@playwright/test';

export default async function preparar() {
  const url = 'http://localhost:4173';
  const api = await request.newContext({ baseURL: url, extraHTTPHeaders: { origin: url } });
  const resposta = await api.post('/api/cadastrar', {
    data: { nome: 'Ana', email: 'ana@exemplo.com', senha: 'senha-segura-1' },
  });
  const conta = (await resposta.json()) as { id: string; nome: string; email: string };
  const { cookies } = await api.storageState();
  mkdirSync('e2e/.sessao', { recursive: true });
  writeFileSync(
    'e2e/.sessao/estado.json',
    JSON.stringify({
      cookies,
      origins: [
        {
          origin: url,
          localStorage: [
            { name: 'grade:contas', value: JSON.stringify([{ ...conta, banco: 'grade' }]) },
            { name: 'grade:sessao', value: conta.id },
          ],
        },
      ],
    }),
  );
  await api.dispose();
}
