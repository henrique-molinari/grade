import { expect, test } from '@playwright/test';

test.use({ storageState: { cookies: [], origins: [] } });

test('login teste preenche, entra com exemplos e sai', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Login teste' }).click();
  await expect(page.getByLabel('E-mail')).toHaveValue('teste@grade.app');
  await page.getByRole('button', { name: 'Entrar', exact: true }).click();

  await expect(page.getByText('Olá, Estudante!')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Cálculo', exact: true })).toBeVisible();
  const sobra = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(sobra).toBe(0);

  await page.getByRole('button', { name: 'Sair da conta' }).click();
  await expect(page.getByRole('heading', { name: 'Entrar' })).toBeVisible();
});

test('cada conta vê só os próprios dados, e senha errada não entra', async ({ page }) => {
  // O servidor é um só para os dois tamanhos de tela.
  const sufixo = `${test.info().project.name}-${String(test.info().repeatEachIndex)}`;
  const criar = async (nome: string, email: string) => {
    await page.getByRole('button', { name: 'Criar uma conta' }).click();
    await page.getByLabel('Nome').fill(nome);
    await page.getByLabel('E-mail').fill(email);
    await page.getByLabel('Senha', { exact: true }).fill('senha-segura-1');
    await page.getByLabel('Repita a senha').fill('senha-segura-1');
    await page.getByRole('button', { name: 'Criar conta' }).click();
    await expect(page.getByRole('button', { name: 'Nova matéria' })).toBeVisible();
  };

  await page.goto('/');
  await criar('Ana', `ana-${sufixo}@exemplo.com`);
  await page.getByRole('button', { name: 'Nova matéria' }).click();
  await page.getByLabel('Nome da matéria').fill('Segredo da Ana');
  await page.getByRole('button', { name: 'Criar' }).click();
  await expect(page.getByRole('link', { name: 'Segredo da Ana' })).toBeVisible();
  await page.getByRole('button', { name: 'Sair da conta' }).click();

  await criar('Bia', `bia-${sufixo}@exemplo.com`);
  await expect(page.getByText('Segredo da Ana')).toHaveCount(0);
  await page.getByRole('button', { name: 'Sair da conta' }).click();

  await page.getByLabel('E-mail').fill(`ana-${sufixo}@exemplo.com`);
  await page.getByLabel('Senha').fill('senha-errada-1');
  await page.getByRole('button', { name: 'Entrar', exact: true }).click();
  await expect(page.getByRole('alert')).toHaveText('E-mail ou senha incorretos.');
  await page.getByLabel('Senha').fill('senha-segura-1');
  await page.getByRole('button', { name: 'Entrar', exact: true }).click();
  await expect(page.getByRole('link', { name: 'Segredo da Ana' })).toBeVisible();
});

test('o tema escolhido continua depois de recarregar', async ({ page }) => {
  await page.goto('/');
  const antes = await page.locator('html').getAttribute('data-tema');
  await page.getByRole('button', { name: /^Usar tema/ }).click();
  const depois = antes === 'escuro' ? 'claro' : 'escuro';
  await expect(page.locator('html')).toHaveAttribute('data-tema', depois);
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-tema', depois);
});

test('pede a troca de senha sem revelar se a conta existe, e recusa link inválido', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByLabel('E-mail').fill('ninguem@exemplo.com');
  await page.getByRole('button', { name: 'Esqueci a senha' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Se houver uma conta' })).toBeVisible();

  await page.goto('/redefinir#chave-que-nao-existe');
  await page.getByLabel('Nova senha', { exact: true }).fill('outra-senha-2');
  await page.getByLabel('Repita a nova senha').fill('outra-senha-2');
  await page.getByRole('button', { name: 'Salvar nova senha' }).click();
  await expect(page.getByRole('alert')).toHaveText('Este link não vale mais. Peça um novo.');
});
