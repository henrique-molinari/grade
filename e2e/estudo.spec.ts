import { expect, type Page, test } from '@playwright/test';

/** Erros de console e violações da política de conteúdo reprovam o teste. */
function vigiar(page: Page): string[] {
  const problemas: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') problemas.push(m.text());
  });
  page.on('pageerror', (erro) => problemas.push(erro.message));
  return problemas;
}

async function semRolagemLateral(page: Page) {
  const sobra = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(sobra).toBe(0);
}

const botao = (page: Page, nome: string) => page.getByRole('button', { name: nome, exact: true });
const semDialogo = (page: Page) => expect(page.getByRole('dialog')).toHaveCount(0);

async function abrirAba(page: Page, aba: string) {
  await page.goto('/');
  await botao(page, 'Nova matéria').click();
  await page.getByLabel('Nome da matéria').fill('Cálculo');
  await botao(page, 'Criar').click();
  await page.getByRole('link', { name: 'Cálculo' }).click();
  await page.getByRole('link', { name: aba }).click();
}

test('resumos: salva sozinho, grava ao trocar de aba e persiste ao recarregar', async ({
  page,
}) => {
  const problemas = vigiar(page);
  await abrirAba(page, 'Resumos');
  await botao(page, 'Novo resumo').click();
  await page.getByLabel('Título').fill('Limites');
  await botao(page, 'Criar').click();
  const area = page.getByRole('textbox', { name: 'Texto de Limites' });
  await area.pressSequentially('ac');
  await area.press('ArrowLeft');
  await area.pressSequentially('b');
  await expect(page.getByText('Salvo', { exact: true })).toBeVisible();
  await expect(area).toHaveValue('abc');
  await page.reload();
  await expect(area).toHaveValue('abc');

  // Troca de aba antes da pausa do salvamento automático.
  await area.fill('antes de sair');
  await page.getByRole('link', { name: 'Kanban' }).click();
  await expect(botao(page, 'Nova tarefa')).toBeVisible();
  await page.reload();
  await page.getByRole('link', { name: 'Resumos' }).click();
  await expect(area).toHaveValue('antes de sair');

  // Recarrega com texto pendente: nada se perde, sem precisar confirmar.
  await area.fill('na hora de recarregar');
  await page.reload();
  await expect(area).toHaveValue('na hora de recarregar');

  await page.setViewportSize({ width: 360, height: 640 });
  await semRolagemLateral(page);
  await botao(page, 'Excluir Limites').click();
  await page.getByRole('dialog').getByRole('button', { name: 'Excluir' }).click();
  await expect(page.getByText('Nenhum resumo nesta matéria.')).toBeVisible();
  expect(problemas).toEqual([]);
});

test('planner: horários em 360 px, sobreposição, prazo e persistência', async ({ page }) => {
  const problemas = vigiar(page);
  await page.setViewportSize({ width: 360, height: 640 });
  await abrirAba(page, 'Kanban');
  const hoje = await page.evaluate(() => new Date().toLocaleDateString('sv-SE'));
  await botao(page, 'Nova tarefa').click();
  await page.getByLabel('Título').fill('Entregar lista');
  await page.getByLabel('Prazo (opcional)').fill(hoje);
  await botao(page, 'Adicionar').click();
  await semDialogo(page);

  await page.getByRole('link', { name: 'Planner' }).click();
  for (const [inicio, fim] of [
    ['08:00', '10:00'],
    ['09:00', '11:00'],
  ] as const) {
    await botao(page, 'Novo horário').click();
    await page.getByLabel('Início', { exact: true }).fill(inicio);
    await page.getByLabel('Fim', { exact: true }).fill(fim);
    await botao(page, 'Adicionar').click();
    await semDialogo(page);
  }
  await page.reload();
  await expect(page.getByText('Sobrepõe outro horário')).toHaveCount(2);
  await expect(page.getByText('Prazo: Entregar lista')).toBeVisible();
  await semRolagemLateral(page);
  await botao(page, 'Próxima semana').click();
  await expect(page.getByText('Prazo: Entregar lista')).toHaveCount(0);
  await botao(page, 'Semana atual').click();

  // Em tela larga os sete dias ficam lado a lado, sem rolagem lateral.
  await page.setViewportSize({ width: 1280, height: 800 });
  const topos = await page
    .getByRole('heading', { level: 3 })
    .evaluateAll((titulos) => titulos.map((t) => t.getBoundingClientRect().top));
  expect(new Set(topos).size).toBe(1);
  await semRolagemLateral(page);

  await botao(page, 'Editar Segunda-feira, 09:00 às 11:00').click();
  await page.getByLabel('Início', { exact: true }).fill('10:00');
  await botao(page, 'Salvar').click();
  await semDialogo(page);
  await expect(page.getByText('Sobrepõe outro horário')).toHaveCount(0);
  await botao(page, 'Excluir Segunda-feira, 10:00 às 11:00').click();
  await page.getByRole('dialog').getByRole('button', { name: 'Excluir' }).click();
  await semDialogo(page);
  await page.reload();
  await expect(page.getByRole('button', { name: /^Editar/ })).toHaveCount(1);
  expect(problemas).toEqual([]);
});

test('exercícios: cadastra, pratica e guarda o histórico ao recarregar', async ({ page }) => {
  const problemas = vigiar(page);
  await abrirAba(page, 'Exercícios');
  await botao(page, 'Nova questão').click();
  await page.getByLabel('Enunciado').fill('2 + 2?');
  await page.getByRole('textbox', { name: 'Alternativa 1' }).fill('3');
  await page.getByRole('textbox', { name: 'Alternativa 2' }).fill('4');
  await page.getByRole('radio', { name: 'Correta: alternativa 2' }).check();
  await botao(page, 'Adicionar').click();
  await semDialogo(page);
  await page.reload();

  // Só pelo teclado.
  await botao(page, 'Praticar').press('Enter');
  await page.getByRole('radio', { name: '4' }).press('Space');
  await botao(page, 'Corrigir').press('Enter');
  await expect(page.getByText('Resultado: 1 de 1.')).toBeVisible();
  await page.reload();
  await expect(page.getByRole('region', { name: 'Histórico' })).toContainText('1 de 1 (100%)');

  await page.setViewportSize({ width: 360, height: 640 });
  await semRolagemLateral(page);
  await botao(page, 'Excluir 2 + 2?').click();
  await page.getByRole('dialog').getByRole('button', { name: 'Excluir' }).click();
  await expect(page.getByText('Nenhuma questão nesta matéria.')).toBeVisible();
  expect(problemas).toEqual([]);
});
