// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LIMITES } from '@/models/validacao';
import { somWebm } from './apoioTestesAudio';
import { repositorioAudios } from './audios';
import { banco } from './banco';
import { repositorioCopia } from './copia';
import { repositorioMaterias } from './materias';
import { repositorioResumos } from './resumos';
import { repositorioTarefas } from './tarefas';

const limpar = () => Promise.all(banco.tables.map((t) => t.clear()));
const contar = () => Promise.all(banco.tables.map((t) => t.count()));

async function popular() {
  const { id: materiaId } = await repositorioMaterias.criar({ nome: 'Cálculo', cor: '#3F51B5' });
  await repositorioTarefas.criar({ materiaId, titulo: 'Lista 1', prazo: null });
  await repositorioResumos.criar({ materiaId, titulo: 'Limites', texto: 'ação ∫' });
  await repositorioAudios.criar({ materiaId, nome: 'Aula', blob: somWebm(), duracao: 3 });
  return materiaId;
}

interface Arquivo {
  versao: number;
  materias: Record<string, unknown>[];
  tarefas: Record<string, unknown>[];
  audios: Record<string, unknown>[];
  naoReconhecidos: unknown[];
  [chave: string]: unknown;
}

const exportarJson = async () =>
  JSON.parse(await (await repositorioCopia.exportar()).arquivo.text()) as Arquivo;
const arquivo = (conteudo: unknown) => new Blob([JSON.stringify(conteudo)]);

beforeEach(async () => {
  await limpar();
});

describe('exportar e importar', () => {
  it('leva todos os dados, com o áudio, para um navegador vazio', async () => {
    const materiaId = await popular();
    const { arquivo: copia, naoReconhecidos } = await repositorioCopia.exportar();
    const antes = await contar();
    await limpar();

    const lida = await repositorioCopia.ler(copia);
    expect(await contar()).toEqual(antes.map(() => 0));
    expect(await repositorioCopia.contarExistentes(lida)).toBe(0);
    expect(await repositorioCopia.importar(lida, { substituir: false })).toBe(4);

    expect(naoReconhecidos).toBe(0);
    expect(await contar()).toEqual(antes);
    const [audio] = (await repositorioAudios.listar(materiaId)).itens;
    expect(audio?.blob.type).toBe('audio/webm');
    expect(await audio?.blob.text()).toBe(await somWebm().text());
    expect((await repositorioResumos.listar(materiaId)).itens[0]?.texto).toBe('ação ∫');
  });

  it('só substitui o que existe quando pedido, e nunca apaga o que é só daqui', async () => {
    const materiaId = await popular();
    const copia = await repositorioCopia.ler((await repositorioCopia.exportar()).arquivo);
    await repositorioMaterias.atualizar(materiaId, { nome: 'Nome novo' });
    await repositorioTarefas.criar({ materiaId, titulo: 'Só daqui', prazo: null });
    const nome = async () => (await repositorioMaterias.obter(materiaId))?.nome;

    expect(await repositorioCopia.contarExistentes(copia)).toBe(4);
    expect(await repositorioCopia.importar(copia, { substituir: false })).toBe(0);
    expect(await nome()).toBe('Nome novo');

    expect(await repositorioCopia.importar(copia, { substituir: true })).toBe(4);
    expect(await nome()).toBe('Cálculo');
    expect((await repositorioTarefas.listar(materiaId)).itens).toHaveLength(2);
  });

  it('desfaz tudo quando uma gravação falha no meio', async () => {
    await popular();
    const copia = await repositorioCopia.ler((await repositorioCopia.exportar()).arquivo);
    await limpar();
    // Os áudios são os últimos: tudo o que veio antes já foi escrito quando a falha acontece.
    const falhar = () => {
      throw new Error('falhou');
    };
    banco.audios.hook('creating', falhar);

    await expect(repositorioCopia.importar(copia, { substituir: false })).rejects.toThrow();
    banco.audios.hook('creating').unsubscribe(falhar);
    expect(await contar()).toEqual(banco.tables.map(() => 0));
  });

  it('recusa e desfaz quando os áudios passariam do teto somado', async () => {
    await popular();
    const copia = await repositorioCopia.ler((await repositorioCopia.exportar()).arquivo);
    await limpar();
    const cheio = vi.spyOn(banco.audios, 'each').mockImplementation((ler) => {
      ler(
        {
          blob: Object.defineProperty(new Blob(), 'size', { value: LIMITES.bytesAudioTotal + 1 }),
        } as never,
        {} as never,
      );
      return Promise.resolve() as never;
    });

    await expect(repositorioCopia.importar(copia, { substituir: false })).rejects.toMatchObject({
      codigo: 'limiteAudio',
    });
    cheio.mockRestore();
    expect(await contar()).toEqual(banco.tables.map(() => 0));
  });

  it('guarda à parte os corrompidos, e a importação os ignora', async () => {
    const materiaId = await popular();
    await banco.tarefas.add({ id: 'ruim', materiaId } as never);
    await banco.resumos.add({ id: 'orfao', materiaId: 'sumiu' } as never);
    const json = await exportarJson();

    expect(json.tarefas).toHaveLength(1);
    expect(json.naoReconhecidos).toHaveLength(2);
    await limpar();
    const lida = await repositorioCopia.ler(arquivo(json));
    expect(await repositorioCopia.importar(lida, { substituir: false })).toBe(4);
  });

  it.each<[string, (json: Arquivo) => unknown]>([
    ['outra versão', (j) => ({ ...j, versao: 2 })],
    ['outro formato', (j) => ({ ...j, formato: 'outro' })],
    ['campo desconhecido', (j) => ({ ...j, extra: 1 })],
    ['chave constructor', (j) => ({ ...j, materias: [{ ...j.materias[0], constructor: {} }] })],
    ['item de matéria ausente', (j) => ({ ...j, materias: [] })],
    ['id repetido', (j) => ({ ...j, tarefas: [j.tarefas[0], j.tarefas[0]] })],
    ['dado fora da regra', (j) => ({ ...j, materias: [{ ...j.materias[0], cor: 'red' }] })],
    ['base64 inválido', (j) => ({ ...j, audios: [{ ...j.audios[0], dados: '***' }] })],
    ['áudio que é HTML', (j) => ({ ...j, audios: [{ ...j.audios[0], dados: btoa('<html>') }] })],
    ['mime fora da lista', (j) => ({ ...j, audios: [{ ...j.audios[0], mime: 'text/html' }] })],
    ['tamanho que não confere', (j) => ({ ...j, audios: [{ ...j.audios[0], tamanho: 1 }] })],
  ])('recusa %s sem gravar nada', async (_caso, alterar) => {
    await popular();
    const json = await exportarJson();
    await limpar();

    await expect(repositorioCopia.ler(arquivo(alterar(json)))).rejects.toMatchObject({
      name: 'ErroPersistencia',
    });
    expect(await contar()).toEqual(banco.tables.map(() => 0));
  });

  it('recusa __proto__ sem poluir o protótipo', async () => {
    await popular();
    const texto = await (await repositorioCopia.exportar()).arquivo.text();

    await expect(
      repositorioCopia.ler(new Blob([texto.replace('{', '{"__proto__":{"poluido":true},')])),
    ).rejects.toMatchObject({ codigo: 'copiaInvalida' });
    expect(({} as Record<string, unknown>).poluido).toBeUndefined();
  });

  it.each([
    ['bytesCopia', 'exportacaoGrande'],
    ['registrosPorTipoNaCopia', 'exportacaoComRegistrosDemais'],
  ] as const)('não gera cópia que passe de %s', async (limite, codigo) => {
    await popular();
    const limites = LIMITES as Record<typeof limite, number>;
    const original = limites[limite];
    limites[limite] = 0;
    try {
      await expect(repositorioCopia.exportar()).rejects.toMatchObject({ codigo });
    } finally {
      limites[limite] = original;
    }
  });

  it('gera a cópia no limite exato de tamanho, e ela é lida', async () => {
    await popular();
    const agora = new Date('2026-12-27T12:00:00.000Z');
    const { arquivo: copia } = await repositorioCopia.exportar(agora);
    const limites = LIMITES as { bytesCopia: number };
    const original = limites.bytesCopia;
    limites.bytesCopia = copia.size;
    try {
      const outra = (await repositorioCopia.exportar(agora)).arquivo;
      await expect(repositorioCopia.ler(outra)).resolves.toBeDefined();
    } finally {
      limites.bytesCopia = original;
    }
  });

  it('recusa o que não é JSON e o que passa do limite', async () => {
    await expect(repositorioCopia.ler(new Blob(['{']))).rejects.toMatchObject({
      codigo: 'copiaInvalida',
    });
    const grande = Object.defineProperty(new Blob(), 'size', { value: LIMITES.bytesCopia + 1 });
    await expect(repositorioCopia.ler(grande)).rejects.toMatchObject({ codigo: 'copiaGrande' });
  });
});

describe('teto e conteúdo ao criar', () => {
  it('recusa conteúdo que não é do formato declarado', async () => {
    const { id: materiaId } = await repositorioMaterias.criar({ nome: 'A', cor: '#3F51B5' });
    const blob = new Blob(['<html>'], { type: 'audio/webm' });

    await expect(
      repositorioAudios.criar({ materiaId, nome: 'x', blob, duracao: 1 }),
    ).rejects.toMatchObject({ codigo: 'formatoAudio' });
    expect(await banco.audios.count()).toBe(0);
  });

  it('soma os áudios de todas as matérias e não passa do teto', async () => {
    const { id: materiaId } = await repositorioMaterias.criar({ nome: 'A', cor: '#3F51B5' });
    await repositorioAudios.criar({ materiaId, nome: 'x', blob: somWebm(), duracao: 1 });
    expect(await repositorioAudios.usoTotal()).toBe(somWebm().size);

    vi.spyOn(banco.audios, 'each').mockImplementation((ler) => {
      ler(
        {
          blob: Object.defineProperty(new Blob(), 'size', { value: LIMITES.bytesAudioTotal }),
        } as never,
        {} as never,
      );
      return Promise.resolve() as never;
    });
    await expect(
      repositorioAudios.criar({ materiaId, nome: 'y', blob: somWebm(), duracao: 1 }),
    ).rejects.toMatchObject({ codigo: 'limiteAudio' });
    expect(await banco.audios.count()).toBe(1);
  });
});
