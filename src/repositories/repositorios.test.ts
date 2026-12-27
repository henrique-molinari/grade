// @vitest-environment node
import Dexie from 'dexie';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { somWebm } from './apoioTestesAudio';
import { repositorioAudios } from './audios';
import { banco } from './banco';
import { repositorioBlocos } from './blocos';
import { ErroPersistencia } from './erros';
import { repositorioMaterias } from './materias';
import { repositorioQuestoes } from './questoes';
import { repositorioResumos } from './resumos';
import { repositorioTarefas } from './tarefas';
import { repositorioTentativas } from './tentativas';

const ID_INEXISTENTE = '3f0c9a52-7c1e-4b7e-9a55-0d6a4a1f2b3c';

beforeEach(async () => {
  await banco.delete();
  await banco.open();
});

const criarMateria = (nome = 'Cálculo') => repositorioMaterias.criar({ nome, cor: '#F44336' });

/** Um registro em cada tabela. */
async function materiaCompleta(nome: string) {
  const materia = await criarMateria(nome);
  const materiaId = materia.id;
  const blob = somWebm();
  await repositorioTarefas.criar({ materiaId, titulo: 'Lista 1', prazo: '2027-03-01' });
  await repositorioResumos.criar({ materiaId, titulo: 'Limites', texto: 'texto' });
  await repositorioBlocos.criar({ materiaId, diaSemana: 1, inicio: '08:00', fim: '09:00' });
  await repositorioQuestoes.criar({
    materiaId,
    enunciado: '1 + 1?',
    alternativas: ['1', '2'],
    correta: 1,
  });
  await repositorioTentativas.registrar({ materiaId, total: 1, acertos: 1 });
  await repositorioAudios.criar({ materiaId, nome: 'Aula', blob, duracao: 3 });
  return materia;
}

const contagens = () =>
  Promise.all(banco.tables.map(async (t) => [t.name, await t.count()])).then(
    (pares) => Object.fromEntries(pares) as Record<string, number>,
  );
const todas = (quantidade: number) =>
  Object.fromEntries(banco.tables.map((t) => [t.name, quantidade]));

const codigo = (codigoEsperado: string) => ({ name: 'ErroPersistencia', codigo: codigoEsperado });

describe('matérias', () => {
  it('cria, edita, obtém e lista em ordem alfabética', async () => {
    const fisica = await criarMateria('Física');
    await criarMateria('álgebra');
    await repositorioMaterias.atualizar(fisica.id, { nome: ' Biologia ', cor: '#4CAF50' });

    expect(await repositorioMaterias.obter(fisica.id)).toEqual({
      id: fisica.id,
      nome: 'Biologia',
      cor: '#4CAF50',
    });
    const { itens, invalidos } = await repositorioMaterias.listar();
    expect(itens.map((m) => m.nome)).toEqual(['álgebra', 'Biologia']);
    expect(invalidos).toBe(0);
  });

  it('recusa dado inválido sem gravar e avisa quando o item não existe', async () => {
    await expect(criarMateria(' ')).rejects.toMatchObject({
      ...codigo('dadoInvalido'),
      message: 'Nome da matéria: preencha este campo.',
    });
    expect(await banco.materias.count()).toBe(0);
    expect(await repositorioMaterias.obter(ID_INEXISTENTE)).toBeUndefined();
    await expect(
      repositorioMaterias.atualizar(ID_INEXISTENTE, { nome: 'x' }),
    ).rejects.toMatchObject(codigo('naoEncontrado'));
  });
});

describe('exclusão em cascata', () => {
  it('apaga tudo da matéria e nada das outras', async () => {
    const alvo = await materiaCompleta('Alvo');
    const outra = await materiaCompleta('Outra');
    expect(await contagens()).toEqual(todas(2));

    await repositorioMaterias.excluir(alvo.id);

    expect(await contagens()).toEqual(todas(1));
    expect((await repositorioTarefas.listar(outra.id)).itens).toHaveLength(1);
  });

  it('desfaz tudo quando falha no último passo', async () => {
    const alvo = await materiaCompleta('Alvo');
    const falhar = () => {
      throw new Error('falha simulada');
    };
    banco.materias.hook('deleting', falhar);
    try {
      await expect(repositorioMaterias.excluir(alvo.id)).rejects.toMatchObject(
        codigo('desconhecido'),
      );
    } finally {
      banco.materias.hook('deleting').unsubscribe(falhar);
    }
    expect(await contagens()).toEqual(todas(1));
  });
});

describe('itens da matéria', () => {
  it('não cria item para matéria que não existe', async () => {
    await expect(
      repositorioResumos.criar({ materiaId: ID_INEXISTENTE, titulo: 'x', texto: '' }),
    ).rejects.toMatchObject(codigo('materiaInexistente'));
    await expect(
      repositorioTarefas.criar({ materiaId: ID_INEXISTENTE, titulo: 'x', prazo: null }),
    ).rejects.toMatchObject(codigo('materiaInexistente'));
    expect(await banco.resumos.count()).toBe(0);
  });

  it('guarda vários resumos por matéria, edita e exclui', async () => {
    const { id: materiaId } = await criarMateria();
    const a = await repositorioResumos.criar({ materiaId, titulo: 'Aula 10', texto: 'a' });
    const b = await repositorioResumos.criar({ materiaId, titulo: 'Aula 2', texto: 'b' });
    await repositorioResumos.atualizar(a.id, { texto: 'novo' });
    expect((await repositorioResumos.listar(materiaId)).itens).toEqual([
      b,
      { ...a, texto: 'novo' },
    ]);

    await repositorioResumos.excluir(b.id);
    expect((await repositorioResumos.listar(materiaId)).itens).toHaveLength(1);
  });

  it('valida o registro inteiro ao editar só um campo', async () => {
    const { id: materiaId } = await criarMateria();
    const bloco = await repositorioBlocos.criar({
      materiaId,
      diaSemana: 1,
      inicio: '08:00',
      fim: '09:00',
    });
    await expect(repositorioBlocos.atualizar(bloco.id, { inicio: '10:00' })).rejects.toMatchObject(
      codigo('dadoInvalido'),
    );
    expect((await repositorioBlocos.listar(materiaId)).itens).toEqual([bloco]);
  });

  it('um registro corrompido fica fora da lista, sem derrubá-la, e é contado', async () => {
    const { id: materiaId } = await criarMateria();
    const boa = await repositorioTarefas.criar({ materiaId, titulo: 'Boa', prazo: null });
    await banco.table('tarefas').add({ id: 'ruim', materiaId, titulo: 42 });
    await banco.table('materias').add({ id: 'ruim' });

    expect(await repositorioTarefas.listar(materiaId)).toEqual({ itens: [boa], invalidos: 1 });
    expect(await repositorioMaterias.listar()).toMatchObject({ invalidos: 1 });
    await expect(repositorioMaterias.obter('ruim')).rejects.toMatchObject(codigo('dadoInvalido'));
  });

  it('lista as tentativas da mais recente para a mais antiga', async () => {
    const { id: materiaId } = await criarMateria();
    for (const dia of [2, 3, 1]) {
      await repositorioTentativas.registrar(
        { materiaId, total: 9, acertos: dia },
        new Date(Date.UTC(2027, 0, dia)),
      );
    }
    const { itens } = await repositorioTentativas.listar(materiaId);
    expect(itens.map((t) => t.acertos)).toEqual([3, 2, 1]);
  });

  it('guarda o conteúdo do áudio, com formato e tamanho do arquivo, e renomeia', async () => {
    const { id: materiaId } = await criarMateria();
    const blob = somWebm('conteúdo', 'audio/webm;codecs=opus');
    const { id } = await repositorioAudios.criar({ materiaId, nome: 'Aula', blob, duracao: 2 });
    await repositorioAudios.renomear(id, 'Aula 1');

    const [audio] = (await repositorioAudios.listar(materiaId)).itens;
    expect(audio).toMatchObject({ nome: 'Aula 1', mime: blob.type, tamanho: blob.size });
    expect(await audio?.blob.text()).toBe(await blob.text());
  });
});

describe('questões', () => {
  it('lista por enunciado, edita, recusa edição inválida e exclui', async () => {
    const { id: materiaId } = await criarMateria();
    const nova = (enunciado: string) =>
      repositorioQuestoes.criar({
        materiaId,
        enunciado,
        alternativas: ['1', '2', '3'],
        correta: 2,
      });
    const b = await nova('B?');
    const a = await nova('A?');
    expect((await repositorioQuestoes.listar(materiaId)).itens).toEqual([a, b]);

    // Tirar alternativas não pode deixar a questão sem resposta certa.
    await expect(
      repositorioQuestoes.atualizar(a.id, { alternativas: ['1', '2'] }),
    ).rejects.toMatchObject({
      ...codigo('dadoInvalido'),
      message: 'Marque a alternativa correta.',
    });
    const editada = await repositorioQuestoes.atualizar(a.id, {
      alternativas: ['1', '2'],
      correta: 0,
    });
    await repositorioQuestoes.excluir(b.id);
    expect((await repositorioQuestoes.listar(materiaId)).itens).toEqual([editada]);
    expect(editada).toEqual({ ...a, alternativas: ['1', '2'], correta: 0 });
  });
});

describe('edição de tarefa', () => {
  it('muda título e prazo sem mexer na coluna nem na ordem', async () => {
    const { id: materiaId } = await criarMateria();
    const t = await repositorioTarefas.criar({ materiaId, titulo: 'a', prazo: '2027-03-01' });
    await repositorioTarefas.mover(t.id, 'revisar', 0);
    await repositorioTarefas.atualizar(t.id, { titulo: ' b ', prazo: null });
    const esperada = { ...t, titulo: 'b', prazo: null, status: 'revisar' };
    expect((await repositorioTarefas.listar(materiaId)).itens).toEqual([esperada]);

    await expect(repositorioTarefas.atualizar(t.id, { prazo: '2027-02-30' })).rejects.toMatchObject(
      codigo('dadoInvalido'),
    );
    await expect(
      repositorioTarefas.atualizar(ID_INEXISTENTE, { titulo: 'x' }),
    ).rejects.toMatchObject(codigo('naoEncontrado'));
    expect((await repositorioTarefas.listar(materiaId)).itens).toEqual([esperada]);
  });
});

describe('ordem das tarefas', () => {
  async function tresTarefas() {
    const { id: materiaId } = await criarMateria();
    const ids: string[] = [];
    for (const titulo of ['a', 'b', 'c']) {
      ids.push((await repositorioTarefas.criar({ materiaId, titulo, prazo: null })).id);
    }
    const coluna = async (status: string) =>
      (await repositorioTarefas.listar(materiaId)).itens
        .filter((t) => t.status === status)
        .map((t) => t.titulo)
        .join('');
    return { ids: ids as [string, string, string], coluna, materiaId };
  }

  it('move dentro da coluna e entre colunas', async () => {
    const { ids, coluna } = await tresTarefas();
    expect(await coluna('aFazer')).toBe('abc');
    await repositorioTarefas.mover(ids[2], 'aFazer', 0);
    expect(await coluna('aFazer')).toBe('cab');
    await repositorioTarefas.mover(ids[0], 'feito', 0);
    await repositorioTarefas.mover(ids[1], 'feito', 99);
    expect(await coluna('aFazer')).toBe('c');
    expect(await coluna('feito')).toBe('ab');
  });

  it('cria no fim mesmo depois de excluir', async () => {
    const { ids, coluna, materiaId } = await tresTarefas();
    await repositorioTarefas.excluir(ids[0]);
    await repositorioTarefas.criar({ materiaId, titulo: 'd', prazo: null });
    expect(await coluna('aFazer')).toBe('bcd');
  });

  it('recusa coluna inválida sem gravar nada', async () => {
    const { ids, materiaId } = await tresTarefas();
    const antes = await repositorioTarefas.listar(materiaId);
    await expect(repositorioTarefas.mover(ids[0], 'outra' as 'feito', 0)).rejects.toMatchObject(
      codigo('dadoInvalido'),
    );
    expect(await repositorioTarefas.listar(materiaId)).toEqual(antes);
  });

  it('avisa quando a tarefa não existe mais', async () => {
    await expect(repositorioTarefas.mover(ID_INEXISTENTE, 'feito', 0)).rejects.toMatchObject(
      codigo('naoEncontrado'),
    );
  });
});

describe('banco', () => {
  it('mantém os dados ao fechar e reabrir em outra conexão', async () => {
    const { id } = await materiaCompleta('Persistente');
    banco.close();
    vi.resetModules();
    const { banco: outro } = await import('./banco');
    const { repositorioMaterias: materias } = await import('./materias');
    try {
      expect(outro).not.toBe(banco);
      expect(await materias.obter(id)).toMatchObject({ nome: 'Persistente' });
      expect(await outro.audios.count()).toBe(1);
    } finally {
      outro.close();
    }
  });

  it('toda tabela além de matérias tem o índice usado na cascata', () => {
    const semIndice = banco.tables.filter((t) => !('materiaId' in t.schema.idxByName));
    expect(semIndice.map((t) => t.name)).toEqual(['materias']);
  });

  it.each([
    ['direta', new DOMException('cheio', 'QuotaExceededError')],
    ['embrulhada', new Dexie.AbortError('abortou', new Dexie.QuotaExceededError('cheio'))],
  ])('traduz falta de espaço %s', async (_, erro) => {
    vi.spyOn(banco.materias, 'add').mockRejectedValue(erro);
    const falha = await criarMateria().catch((e: unknown) => e);
    expect(falha).toBeInstanceOf(ErroPersistencia);
    expect(falha).toMatchObject({
      ...codigo('cota'),
      message: expect.stringContaining('espaço') as string,
    });
  });

  it('traduz navegador sem IndexedDB', async () => {
    const original = Dexie.dependencies.indexedDB;
    vi.resetModules();
    try {
      Dexie.dependencies.indexedDB = undefined as unknown as IDBFactory;
      const { repositorioMaterias: materias } = await import('./materias');
      await expect(materias.listar()).rejects.toMatchObject(codigo('indisponivel'));
    } finally {
      Dexie.dependencies.indexedDB = original;
    }
  });
});
