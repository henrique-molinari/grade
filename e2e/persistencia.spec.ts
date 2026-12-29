import { fileURLToPath } from 'node:url';
import { expect, type Page, test } from '@playwright/test';
import { build } from 'vite';

// Os repositórios reais são montados à parte e entregues só a esta página, na origem e sob a
// política de conteúdo do build de produção, que continua sem expor o banco.
const ENDERECO = '/apoio-de-teste/repositorios.js';
type Repositorios = typeof import('./apoio/repositorios');

// Com service worker, a requisição não passaria pela rota de teste.
test.use({ serviceWorkers: 'block' });

let codigo = '';

test.beforeAll(async () => {
  const caminho = (relativo: string) => fileURLToPath(new URL(relativo, import.meta.url));
  const resultado = await build({
    configFile: false,
    logLevel: 'error',
    publicDir: false,
    resolve: { alias: { '@': caminho('../src') } },
    build: {
      write: false,
      lib: { entry: caminho('./apoio/repositorios.ts'), formats: ['es'] },
    },
  });
  const saida = [resultado].flat()[0];
  if (!saida || !('output' in saida)) throw new Error('O pacote de teste não foi gerado.');
  codigo = saida.output[0].code;
});

async function abrir(page: Page) {
  await page.route(`**${ENDERECO}`, (rota) =>
    rota.fulfill({ contentType: 'text/javascript', body: codigo }),
  );
  await page.goto('/');
}

test('grava, relê depois de recarregar e exclui em cascata', async ({ page }) => {
  const problemas: string[] = [];
  page.on('console', (m) => {
    // Aviso do próprio executor, por causa do serviceWorkers: 'block'.
    if (m.text() === 'Service Worker registration blocked by Playwright') return;
    if (m.type() === 'error' || m.type() === 'warning') problemas.push(m.text());
  });
  page.on('pageerror', (erro) => problemas.push(erro.message));
  // O validador captura o bloqueio e segue; só este evento o revela (vira pageerror).
  await page.addInitScript(() => {
    document.addEventListener('securitypolicyviolation', (evento) => {
      throw new Error(`Política de conteúdo: ${evento.violatedDirective} ${evento.blockedURI}`);
    });
  });
  await abrir(page);

  const materiaId = await page.evaluate(async (endereco) => {
    const r = (await import(endereco)) as Repositorios;
    const materia = await r.repositorioMaterias.criar({ nome: 'Cálculo', cor: '#3F51B5' });
    await r.repositorioTarefas.criar({
      materiaId: materia.id,
      titulo: 'Derivadas',
      prazo: '2027-03-01',
    });
    await r.repositorioAudios.criar({
      materiaId: materia.id,
      nome: 'Aula',
      // Começo de um arquivo WebM, para passar pela conferência de assinatura.
      blob: new Blob([new Uint8Array([0x1a, 0x45, 0xdf, 0xa3]), 'webm som'], {
        type: 'audio/webm',
      }),
      duracao: 1,
    });
    return materia.id;
  }, ENDERECO);

  const ler = () =>
    page.evaluate(
      async ({ endereco, id }) => {
        const r = (await import(endereco)) as Repositorios;
        const audios = (await r.repositorioAudios.listar(id)).itens;
        return {
          materias: (await r.repositorioMaterias.listar()).itens.map((m) => m.nome),
          tarefas: (await r.repositorioTarefas.listar(id)).itens.map((t) => [t.titulo, t.prazo]),
          audios: await Promise.all(audios.map(async (a) => (await a.blob.text()).slice(-8))),
        };
      },
      { endereco: ENDERECO, id: materiaId },
    );

  await page.reload();
  expect(await ler()).toEqual({
    materias: ['Cálculo'],
    tarefas: [['Derivadas', '2027-03-01']],
    audios: ['webm som'],
  });

  await page.evaluate(
    async ({ endereco, id }) => {
      const r = (await import(endereco)) as Repositorios;
      await r.repositorioMaterias.excluir(id);
    },
    { endereco: ENDERECO, id: materiaId },
  );
  await page.reload();
  expect(await ler()).toEqual({ materias: [], tarefas: [], audios: [] });
  // Inclui violações da política de conteúdo, como a geração de código pelo validador.
  expect(problemas).toEqual([]);
});
