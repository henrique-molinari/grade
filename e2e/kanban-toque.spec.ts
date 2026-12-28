import { expect, type Page, test } from '@playwright/test';

test.use({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true });

/** Matéria com uma tarefa; devolve como tocar a tela, que o Playwright não arrasta sozinho. */
async function preparar(page: Page, empilhado: boolean) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Nova matéria' }).click();
  await page.getByLabel('Nome da matéria').fill('Toque');
  await page.getByRole('button', { name: 'Criar' }).click();
  await page.getByRole('link', { name: 'Toque' }).click();
  if (empilhado) {
    await page.getByRole('button', { name: 'Personalizar quadro' }).click();
    await page.getByLabel('Uma embaixo da outra').check();
    await page.getByRole('button', { name: 'Salvar' }).click();
  }
  await page.getByRole('button', { name: 'Nova tarefa' }).click();
  await page.getByLabel('Título').fill('Um');
  await page.getByRole('button', { name: 'Adicionar', exact: true }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);

  const centro = async (nome: string) => {
    const caixa = await page.getByRole('heading', { name: nome }).boundingBox();
    if (!caixa) throw new Error(`sem posição: ${nome}`);
    return { x: caixa.x + caixa.width / 2, y: caixa.y + caixa.height / 2 };
  };
  const sessao = await page.context().newCDPSession(page);
  const toque = (type: 'touchStart' | 'touchMove' | 'touchEnd', ponto?: { x: number; y: number }) =>
    sessao.send('Input.dispatchTouchEvent', { type, touchPoints: ponto ? [ponto] : [] });
  const arrastarPara = async (origem: { x: number; y: number }, fim: { x: number; y: number }) => {
    await toque('touchStart', origem);
    await page.waitForTimeout(400);
    for (let passo = 1; passo <= 12; passo++) {
      await toque('touchMove', {
        x: origem.x + ((fim.x - origem.x) * passo) / 12,
        y: origem.y + ((fim.y - origem.y) * passo) / 12,
      });
      await page.waitForTimeout(30);
    }
  };
  return { centro, toque, arrastarPara };
}

const titulos = (page: Page, etapa: RegExp) =>
  page.getByRole('region', { name: etapa }).getByRole('heading', { level: 3 });

test('segurar o cartão com o dedo move para outra etapa', async ({ page }) => {
  const { centro, toque, arrastarPara } = await preparar(page, true);
  const origem = await centro('Um');
  const destino = await centro('Fazendo (0)');
  await arrastarPara(origem, { x: origem.x, y: destino.y + 30 });
  await toque('touchEnd');
  await expect(titulos(page, /^Fazendo/)).toHaveText('Um');
});

test('na esteira, levar o cartão à borda rola o quadro até a próxima etapa', async ({ page }) => {
  const { centro, toque, arrastarPara } = await preparar(page, false);
  const origem = await centro('Um');
  await arrastarPara(origem, { x: 385, y: origem.y });
  // Parado na borda, o quadro rola sozinho.
  await page.waitForTimeout(1500);
  await toque('touchEnd');
  await expect(titulos(page, /^A fazer/)).toHaveCount(0);
});

test('cores escolhidas aparecem no quadro e continuam depois de recarregar', async ({ page }) => {
  await preparar(page, true);
  await page.getByRole('button', { name: 'Personalizar quadro' }).click();
  await page.getByLabel('Cor da etapa A fazer').fill('#004400');
  await page.getByLabel('Título das tarefas').fill('#ffee00');
  await page.getByRole('button', { name: 'Salvar' }).click();
  await page.reload();
  await expect(page.getByRole('region', { name: /^A fazer/ })).toHaveCSS(
    'background-color',
    'rgb(0, 68, 0)',
  );
  await expect(page.getByRole('heading', { name: 'Um' })).toHaveCSS('color', 'rgb(255, 238, 0)');
});
