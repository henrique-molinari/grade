import { expect, type Locator, type Page, test } from '@playwright/test';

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

async function cabeNaTela(page: Page, elemento: Locator) {
  const caixa = await elemento.boundingBox();
  const tela = page.viewportSize();
  expect(caixa && tela).toBeTruthy();
  if (!caixa || !tela) return;
  expect(caixa.x).toBeGreaterThanOrEqual(0);
  expect(caixa.y).toBeGreaterThanOrEqual(0);
  expect(caixa.x + caixa.width).toBeLessThanOrEqual(tela.width);
  expect(caixa.y + caixa.height).toBeLessThanOrEqual(tela.height);
}

async function criarMateria(page: Page, nome: string) {
  await page.getByRole('button', { name: 'Nova matéria' }).click();
  await page.getByLabel('Nome da matéria').fill(nome);
  await page.getByRole('radio', { name: 'Azul', exact: true }).check();
  await page.getByRole('button', { name: 'Criar' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
}

async function criarTarefa(page: Page, titulo: string) {
  await page.getByRole('button', { name: 'Nova tarefa' }).click();
  await page.getByLabel('Título').fill(titulo);
  await page.getByRole('button', { name: 'Adicionar', exact: true }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
}

const coluna = (page: Page, nome: string) =>
  page.getByRole('region', { name: new RegExp(`^${nome}`) });
const titulos = (page: Page, nome: string) => coluna(page, nome).getByRole('heading', { level: 3 });

/** Espera a posição da rolagem ficar igual por 10 quadros seguidos. */
async function rolagemParada(page: Page) {
  await page.evaluate(
    () =>
      new Promise<void>((resolver) => {
        let anterior = window.scrollY;
        let iguais = 0;
        const conferir = () => {
          iguais = window.scrollY === anterior ? iguais + 1 : 0;
          anterior = window.scrollY;
          if (iguais >= 10) resolver();
          else requestAnimationFrame(conferir);
        };
        requestAnimationFrame(conferir);
      }),
  );
}

/** Confirma que o movimento já foi gravado: o aviso só aparece depois da gravação. */
const gravado = (page: Page, aviso: string) => expect(page.getByText(aviso)).toBeAttached();

/** Arrasta pela alça com o mouse. */
async function arrastar(page: Page, titulo: string, destino: Locator) {
  const alca = page.getByRole('button', { name: `Arrastar ${titulo}` });
  await alca.scrollIntoViewIfNeeded();
  const de = await alca.boundingBox();
  const para = await destino.boundingBox();
  if (!de || !para) throw new Error('Elemento sem posição.');
  await page.mouse.move(de.x + de.width / 2, de.y + de.height / 2);
  await page.mouse.down();
  const altura = page.viewportSize()?.height ?? 0;
  if (para.y + para.height / 2 > altura - 10) {
    // Destino abaixo da tela: segura perto da borda e deixa o quadro rolar sozinho.
    await page.mouse.move(de.x + de.width / 2, altura - 5, { steps: 10 });
    await expect(destino).toBeInViewport({ ratio: 1 });
  }
  // A rolagem automática do arraste move o destino sob o ponteiro. Só solta depois de um
  // movimento durante o qual a página não rolou.
  await expect(async () => {
    await rolagemParada(page);
    const antes = await page.evaluate(() => window.scrollY);
    const agora = await destino.boundingBox();
    if (!agora) throw new Error('Elemento sem posição.');
    await page.mouse.move(agora.x + agora.width / 2, agora.y + agora.height / 2, { steps: 15 });
    await rolagemParada(page);
    expect(await page.evaluate(() => window.scrollY)).toBe(antes);
  }).toPass();
  await page.mouse.up();
}

test('cria, persiste, edita e exclui uma matéria com tudo que é dela', async ({ page }) => {
  const problemas = vigiar(page);
  await page.goto('/');
  await criarMateria(page, 'Cálculo');

  await page.reload();
  await page.getByRole('link', { name: 'Cálculo' }).click();
  await criarTarefa(page, 'Derivadas');
  const endereco = page.url();

  // Navegar e voltar mantém os dados.
  await page.getByRole('link', { name: 'Grade, ir para o início' }).click();
  await page.getByRole('button', { name: 'Editar Cálculo' }).click();
  await page.getByLabel('Nome da matéria').fill('Cálculo II');
  await page.getByRole('button', { name: 'Salvar' }).click();
  await page.getByRole('link', { name: 'Cálculo II' }).click();
  await expect(titulos(page, 'A fazer')).toHaveText(['Derivadas']);

  await page.goBack();
  await page.getByRole('button', { name: 'Excluir Cálculo II' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Excluir' }).click();
  await expect(page.getByRole('heading', { name: 'Nenhuma matéria cadastrada.' })).toBeVisible();
  await page.goto(endereco);
  await expect(page.getByRole('heading', { name: 'Matéria não encontrada.' })).toBeVisible();
  const sobras = await page.evaluate(
    () =>
      new Promise<number>((resolver, rejeitar) => {
        const pedido = indexedDB.open('grade');
        pedido.onerror = () => {
          rejeitar(new Error('banco inacessível'));
        };
        pedido.onsuccess = () => {
          const banco = pedido.result;
          const transacao = banco.transaction([...banco.objectStoreNames]);
          let total = 0;
          for (const nome of transacao.objectStoreNames) {
            const contagem = transacao.objectStore(nome).count();
            contagem.onsuccess = () => {
              total += contagem.result;
            };
          }
          transacao.oncomplete = () => {
            banco.close();
            resolver(total);
          };
        };
      }),
  );
  expect(sobras).toBe(0);
  expect(problemas).toEqual([]);
});

test('move tarefas por arraste e por teclado, mantém a ordem e exclui', async ({ page }) => {
  const problemas = vigiar(page);
  await page.goto('/');
  await criarMateria(page, 'Física');
  await page.getByRole('link', { name: 'Física' }).click();
  // Empilhado, para todas as etapas estarem na largura da tela ao arrastar.
  await page.getByRole('button', { name: 'Personalizar quadro' }).click();
  await page.getByLabel('Uma embaixo da outra').check();
  await page.getByRole('button', { name: 'Salvar' }).click();
  await criarTarefa(page, 'Um');
  await criarTarefa(page, 'Dois');
  const acoes = (titulo: string) =>
    page.getByRole('button', { name: `Ações de ${titulo}` }).click();

  // Reordena arrastando na mesma coluna.
  await arrastar(page, 'Dois', coluna(page, 'A fazer').getByRole('listitem').first());
  await expect(titulos(page, 'A fazer')).toHaveText(['Dois', 'Um']);

  // Arraste pelo teclado.
  await page.getByRole('button', { name: 'Arrastar Um' }).focus();
  await page.keyboard.press('Space');
  await expect(page.getByText('Movendo “Um”.')).toBeAttached();
  // O sensor de teclado só passa a ouvir as setas num setTimeout e depois de medir as colunas.
  await page.evaluate(
    () => new Promise((resolver) => requestAnimationFrame(() => setTimeout(resolver))),
  );
  await page.keyboard.press('ArrowUp');
  await expect(page.getByText(/“Um” está sobre/)).toBeAttached();
  await page.keyboard.press('Space');
  await expect(titulos(page, 'A fazer')).toHaveText(['Um', 'Dois']);
  await gravado(page, '“Um” movida para A fazer, posição 1.');

  // Muda de coluna arrastando.
  await arrastar(page, 'Um', coluna(page, 'Fazendo').getByRole('list'));
  await expect(titulos(page, 'Fazendo')).toHaveText(['Um']);
  await gravado(page, '“Um” movida para Fazendo, posição 1.');
  await page.reload();
  await expect(titulos(page, 'A fazer')).toHaveText(['Dois']);
  await expect(titulos(page, 'Fazendo')).toHaveText(['Um']);

  // Alternativa sem arrastar.
  await acoes('Dois');
  await page.getByLabel('Coluna de Dois').focus();
  await page.getByLabel('Coluna de Dois').selectOption('feito');
  await expect(titulos(page, 'Feito')).toHaveText(['Dois']);
  await expect(page.getByLabel('Coluna de Dois')).toBeFocused();
  await gravado(page, '“Dois” movida para Feito, posição 1.');
  await page.reload();
  await expect(titulos(page, 'Feito')).toHaveText(['Dois']);

  await acoes('Dois');
  await page.getByRole('button', { name: 'Excluir Dois' }).focus();
  await page.keyboard.press('Enter');
  await page.getByRole('dialog').getByRole('button', { name: 'Excluir' }).click();
  await expect(titulos(page, 'Feito')).toHaveCount(0);
  await page.reload();
  await expect(titulos(page, 'Fazendo')).toHaveText(['Um']);
  await expect(titulos(page, 'Feito')).toHaveCount(0);
  expect(problemas).toEqual([]);
});

test('em 360 px, telas e janelas cabem e funcionam', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto('/');

  await page.getByRole('button', { name: 'Nova matéria' }).click();
  await cabeNaTela(page, page.getByRole('dialog'));
  await page.getByLabel('Nome da matéria').fill('a descartar');
  // Esc fecha e devolve o foco; reabrir vem limpo.
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Nova matéria' })).toBeFocused();
  await page.getByRole('button', { name: 'Nova matéria' }).click();
  await expect(page.getByLabel('Nome da matéria')).toHaveValue('');
  await page.getByRole('button', { name: 'Cancelar' }).click();

  const longo = 'Pneumoultramicroscopicossilicovulcanoconiose aplicada';
  await criarMateria(page, longo);
  await criarMateria(page, 'Álgebra');
  await semRolagemLateral(page);
  const cartoes = await page
    .getByRole('listitem')
    .evaluateAll((itens) => itens.map((item) => item.getBoundingClientRect().top));
  expect(cartoes[0]).toBe(cartoes[1]);

  await page.getByRole('link', { name: longo }).click();
  await page.getByRole('button', { name: 'Nova tarefa' }).click();
  await cabeNaTela(page, page.getByRole('dialog'));
  await page.getByRole('button', { name: 'Cancelar' }).click();
  await criarTarefa(page, longo);
  await semRolagemLateral(page);
});
