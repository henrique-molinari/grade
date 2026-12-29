import { readFile } from 'node:fs/promises';
import { expect, type Page, test } from '@playwright/test';

// Microfone falso do Chromium: um bipe, sem aparelho de verdade. O "headless shell" não grava,
// por isso o navegador completo.
test.use({
  channel: 'chromium',
  launchOptions: { args: ['--use-fake-device-for-media-stream'] },
});

/** Erros de console e violações da política de conteúdo reprovam o teste. */
function vigiar(page: Page): string[] {
  const problemas: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') problemas.push(m.text());
  });
  page.on('pageerror', (erro) => problemas.push(erro.message));
  return problemas;
}

const botao = (page: Page, nome: string) => page.getByRole('button', { name: nome, exact: true });
const semDialogo = (page: Page) => expect(page.getByRole('dialog')).toHaveCount(0);

async function semRolagemLateral(page: Page) {
  const sobra = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(sobra).toBe(0);
}

async function abrirAudios(page: Page) {
  await page.goto('/');
  await botao(page, 'Nova matéria').click();
  await page.getByLabel('Nome da matéria').fill('Cálculo');
  await botao(page, 'Criar').click();
  await page.getByRole('link', { name: 'Cálculo' }).click();
  await page.getByRole('link', { name: 'Áudios' }).click();
}

/** Guarda as trilhas entregues ao aplicativo, para conferir que foram soltas. */
async function vigiarMicrofone(page: Page) {
  await page.addInitScript(() => {
    const original = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    const trilhas: MediaStreamTrack[] = [];
    Object.assign(window, { trilhas });
    navigator.mediaDevices.getUserMedia = async (pedido) => {
      const fluxo = await original(pedido);
      trilhas.push(...fluxo.getTracks());
      return fluxo;
    };
  });
}

const estadosDasTrilhas = (page: Page) =>
  page.evaluate(() =>
    (window as unknown as { trilhas: MediaStreamTrack[] }).trilhas.map((t) => t.readyState),
  );

async function gravar(page: Page) {
  await botao(page, 'Gravar áudio').click();
  await expect(page.getByText('Gravando.', { exact: true })).toBeVisible();
  await expect(page.getByText('Tempo gravado: 00:01')).toBeVisible({ timeout: 10_000 });
}

async function tocar(page: Page) {
  const audio = page.locator('audio').first();
  await audio.evaluate((a: HTMLAudioElement) => a.play());
  await expect
    .poll(() => audio.evaluate((a: HTMLAudioElement) => a.currentTime))
    .toBeGreaterThan(0);
  await audio.evaluate((a: HTMLAudioElement) => {
    a.pause();
  });
}

test('áudios: grava, solta o microfone, toca, renomeia, persiste e exclui', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['microphone']);
  const problemas = vigiar(page);
  await vigiarMicrofone(page);
  await abrirAudios(page);

  await gravar(page);
  await botao(page, 'Parar e salvar').click();
  await expect(page.locator('audio')).toHaveCount(1);
  expect(await estadosDasTrilhas(page)).toEqual(['ended']);
  await tocar(page);

  await page.getByRole('button', { name: /^Renomear/ }).click();
  await page.getByRole('textbox', { name: 'Nome' }).fill('Aula 1');
  await botao(page, 'Salvar').click();
  await semDialogo(page);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Aula 1' })).toBeVisible();
  await tocar(page);
  await semRolagemLateral(page);

  // Sair da aba no meio da gravação: encerra, solta o microfone e salva.
  await gravar(page);
  await page.getByRole('link', { name: 'Kanban' }).click();
  await expect.poll(() => estadosDasTrilhas(page)).toEqual(['ended']);
  await page.getByRole('link', { name: 'Áudios' }).click();
  await expect(page.locator('audio')).toHaveCount(2);

  await botao(page, 'Excluir Aula 1').click();
  await botao(page, 'Excluir').click();
  await expect(page.locator('audio')).toHaveCount(1);
  // Quem abriu a janela sumiu: o foco vai para o conteúdo, não se perde.
  await expect(page.locator('main')).toBeFocused();
  expect(problemas).toEqual([]);
});

test('áudios: permissão negada mostra o que fazer', async ({ page }) => {
  await abrirAudios(page);
  await botao(page, 'Gravar áudio').click();
  await expect(page.getByRole('alert')).toContainText('O acesso ao microfone foi negado.');
  await expect(botao(page, 'Gravar áudio')).toBeEnabled();
});

test('dados: exporta com o áudio e importa num navegador vazio', async ({
  page,
  context,
  browser,
  baseURL,
}, info) => {
  await context.grantPermissions(['microphone']);
  const problemas = vigiar(page);
  await abrirAudios(page);
  await gravar(page);
  await botao(page, 'Parar e salvar').click();
  await expect(page.locator('audio')).toHaveCount(1);

  await page.getByRole('link', { name: 'Dados' }).click();
  const [baixado] = await Promise.all([
    page.waitForEvent('download'),
    botao(page, 'Exportar todos os dados').click(),
  ]);
  expect(baixado.suggestedFilename()).toMatch(/^grade-\d{4}-\d{2}-\d{2}\.json$/);
  const caminho = info.outputPath('copia.json');
  await baixado.saveAs(caminho);
  const copia = JSON.parse(await readFile(caminho, 'utf8')) as { audios: { dados: string }[] };
  expect(copia.audios[0]?.dados.length).toBeGreaterThan(100);
  await semRolagemLateral(page);
  expect(problemas).toEqual([]);

  const outro = await browser.newContext({ baseURL: baseURL ?? '' });
  const nova = await outro.newPage();
  const problemasNova = vigiar(nova);
  await nova.goto('/dados');
  await nova.getByLabel('Arquivo da cópia').setInputFiles(caminho);
  await expect(nova.getByRole('dialog')).toContainText('Áudios: 1');
  await botao(nova, 'Importar').click();
  await semDialogo(nova);
  await expect(nova.getByRole('status').first()).toContainText('Itens gravados: 2.');
  await nova.goto('/');
  await nova.getByRole('link', { name: 'Cálculo' }).click();
  await nova.getByRole('link', { name: 'Áudios' }).click();
  await tocar(nova);
  expect(problemasNova).toEqual([]);
  await outro.close();
});

test('teclado: cria, abre e exclui uma matéria sem usar o ponteiro', async ({ page }) => {
  const problemas = vigiar(page);
  await page.goto('/');
  await expect(botao(page, 'Nova matéria')).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Pular para o conteúdo' })).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await expect(botao(page, 'Nova matéria')).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.type('Álgebra');
  await page.keyboard.press('Enter');
  await semDialogo(page);

  await botao(page, 'Excluir Álgebra').focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Escape');
  await semDialogo(page);
  await expect(botao(page, 'Excluir Álgebra')).toBeFocused();
  await page.keyboard.press('Enter');
  await botao(page, 'Excluir').focus();
  await page.keyboard.press('Enter');
  await semDialogo(page);
  await expect(page.locator('main')).toBeFocused();
  expect(problemas).toEqual([]);
});
