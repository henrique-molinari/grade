import { expect, test } from '@playwright/test';

test('abre com logo e estado vazio, sem erro nem recurso externo', async ({ page, baseURL }) => {
  const problemas: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') problemas.push(m.text());
  });
  page.on('pageerror', (erro) => problemas.push(erro.message));
  page.on('request', (r) => {
    if (!r.url().startsWith(baseURL ?? '')) problemas.push(r.url());
  });

  await page.goto('/');

  await expect(page.getByRole('heading', { name: 'Nenhuma matéria cadastrada.' })).toBeVisible();
  const logo = page.getByTestId('logo');
  await expect(logo).toBeVisible();
  const escuro = await page.evaluate(() => matchMedia('(prefers-color-scheme: dark)').matches);
  const imagem = await logo.evaluate((img: HTMLImageElement) => ({
    origem: img.currentSrc,
    largura: img.naturalWidth,
  }));
  expect(imagem.origem).toContain(escuro ? 'logo-branco.png' : 'logo-preto.png');
  expect(imagem.largura).toBeGreaterThan(0);
  await expect(page.locator('body')).toHaveCSS(
    'background-color',
    escuro ? 'rgb(0, 0, 0)' : 'rgb(255, 255, 255)',
  );
  const sobra = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(sobra).toBe(0);
  expect(problemas).toEqual([]);
});

test('bloqueia script inline pela política de conteúdo', async ({ page }) => {
  await page.goto('/');
  const executou = await page.evaluate(() => {
    const script = document.createElement('script');
    script.textContent = 'document.documentElement.dataset.injetado = "sim"';
    document.head.append(script);
    return document.documentElement.dataset.injetado === 'sim';
  });
  expect(executou).toBe(false);
});

test('é instalável: manifesto e ícones válidos', async ({ page, request }) => {
  await page.goto('/');
  const caminho = await page.locator('link[rel=manifest]').getAttribute('href');
  const manifesto = (await (await request.get(caminho ?? '')).json()) as {
    display: string;
    icons: { src: string; sizes: string; purpose: string }[];
  };
  expect(manifesto.display).toBe('standalone');
  expect(manifesto.icons.map((i) => `${i.sizes} ${i.purpose}`)).toEqual([
    '192x192 any',
    '512x512 any',
    '512x512 maskable',
  ]);
  for (const icone of manifesto.icons) {
    const largura = await page.evaluate(async (src) => {
      const img = new Image();
      img.src = src;
      await img.decode();
      return img.naturalWidth;
    }, icone.src);
    expect([largura, largura].join('x')).toBe(icone.sizes);
  }
});

test('funciona offline depois da primeira visita', async ({ page, context }) => {
  await page.goto('/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await context.setOffline(true);

  // Prova que a rede caiu mesmo: um arquivo fora do cache não responde.
  const redeCaiu = await page.evaluate(() =>
    fetch('/fora-do-cache.txt').then(
      () => false,
      () => true,
    ),
  );
  expect(redeCaiu).toBe(true);

  await page.reload();
  await expect(page.getByRole('heading', { name: 'Nenhuma matéria cadastrada.' })).toBeVisible();
  const largura = await page
    .getByTestId('logo')
    .evaluate((img: HTMLImageElement) => img.decode().then(() => img.naturalWidth));
  expect(largura).toBeGreaterThan(0);

  await page.goto('/endereco-que-nao-existe');
  await expect(page.getByRole('heading', { name: 'Página não encontrada.' })).toBeVisible();
});
