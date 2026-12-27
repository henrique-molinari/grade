import { describe, expect, it } from 'vitest';
import { esquemaAudio } from './audio';
import { esquemaBloco } from './bloco';
import { esquemaMateria } from './materia';
import { esquemaQuestao } from './questao';
import { esquemaResumo } from './resumo';
import { esquemaTarefa } from './tarefa';
import { esquemaTentativa } from './tentativa';
import { LIMITES, z } from './validacao';

const id = '3f0c9a52-7c1e-4b7e-9a55-0d6a4a1f2b3c';
const blob = new Blob(['som'], { type: 'audio/webm;codecs=opus' });

const materia = { id, nome: 'Cálculo', cor: '#F44336' };
const tarefa = {
  id,
  materiaId: id,
  titulo: 'Derivadas',
  status: 'aFazer',
  ordem: 0,
  prazo: '2028-02-29',
};
const resumo = { id, materiaId: id, titulo: 'Limites', texto: '' };
const bloco = { id, materiaId: id, diaSemana: 1, inicio: '08:00', fim: '09:30' };
const questao = { id, materiaId: id, enunciado: '1 + 1?', alternativas: ['1', '2'], correta: 1 };
const tentativa = {
  id,
  materiaId: id,
  realizadaEm: '2027-01-02T03:04:05.678Z',
  total: 5,
  acertos: 5,
};
const audio = {
  id,
  materiaId: id,
  nome: 'Aula 1',
  blob,
  mime: blob.type,
  duracao: 1.5,
  tamanho: blob.size,
};

const textos = (quantidade: number) => Array.from({ length: quantidade }, (_, i) => String(i));

it('não gera código em tempo de execução, que a política de conteúdo bloqueia', () => {
  expect(z.config().jitless).toBe(true);
});

describe('aceita', () => {
  it.each<[string, z.ZodType, object]>([
    ['matéria', esquemaMateria, materia],
    ['nome no limite', esquemaMateria, { ...materia, nome: 'a'.repeat(LIMITES.nomeMateria) }],
    ['tarefa com prazo em 29/02 de ano bissexto', esquemaTarefa, tarefa],
    ['tarefa sem prazo', esquemaTarefa, { ...tarefa, prazo: null }],
    ['resumo sem texto', esquemaResumo, resumo],
    ['bloco', esquemaBloco, bloco],
    ['questão com 2 alternativas', esquemaQuestao, questao],
    ['questão com 5 alternativas', esquemaQuestao, { ...questao, alternativas: textos(5) }],
    ['tentativa com todos os acertos', esquemaTentativa, tentativa],
    ['áudio', esquemaAudio, audio],
  ])('%s', (_, esquema, dado) => {
    expect(esquema.safeParse(dado).error).toBeUndefined();
  });
});

describe('recusa', () => {
  it.each<[string, z.ZodType, object, string]>([
    ['id fora do formato', esquemaMateria, { ...materia, id: '1' }, 'id'],
    ['nome só com espaços', esquemaMateria, { ...materia, nome: '   ' }, 'nome'],
    [
      'nome longo',
      esquemaMateria,
      { ...materia, nome: 'a'.repeat(LIMITES.nomeMateria + 1) },
      'nome',
    ],
    ['cor fora da lista', esquemaMateria, { ...materia, cor: '#123456' }, 'cor'],
    ['campo desconhecido', esquemaMateria, { ...materia, extra: 1 }, ''],
    ['status desconhecido', esquemaTarefa, { ...tarefa, status: 'estudando' }, 'status'],
    ['ordem negativa', esquemaTarefa, { ...tarefa, ordem: -1 }, 'ordem'],
    ['data inexistente', esquemaTarefa, { ...tarefa, prazo: '2027-02-29' }, 'prazo'],
    ['prazo com hora', esquemaTarefa, { ...tarefa, prazo: '2027-02-28T10:00:00Z' }, 'prazo'],
    [
      'título longo',
      esquemaTarefa,
      { ...tarefa, titulo: 'a'.repeat(LIMITES.tituloTarefa + 1) },
      'titulo',
    ],
    [
      'resumo longo',
      esquemaResumo,
      { ...resumo, texto: 'a'.repeat(LIMITES.textoResumo + 1) },
      'texto',
    ],
    ['dia da semana 7', esquemaBloco, { ...bloco, diaSemana: 7 }, 'diaSemana'],
    ['horário inexistente', esquemaBloco, { ...bloco, fim: '24:00' }, 'fim'],
    ['fim igual ao início', esquemaBloco, { ...bloco, fim: '08:00' }, 'fim'],
    [
      '1 alternativa',
      esquemaQuestao,
      { ...questao, alternativas: ['1'], correta: 0 },
      'alternativas',
    ],
    ['6 alternativas', esquemaQuestao, { ...questao, alternativas: textos(6) }, 'alternativas'],
    [
      'alternativas repetidas',
      esquemaQuestao,
      { ...questao, alternativas: ['a', ' a '] },
      'alternativas',
    ],
    ['correta fora da lista', esquemaQuestao, { ...questao, correta: 2 }, 'correta'],
    ['nenhuma correta', esquemaQuestao, { ...questao, correta: undefined }, 'correta'],
    ['mais acertos que questões', esquemaTentativa, { ...tentativa, acertos: 6 }, 'acertos'],
    ['tentativa sem questões', esquemaTentativa, { ...tentativa, total: 0, acertos: 0 }, 'total'],
    ['mime que não é áudio', esquemaAudio, { ...audio, mime: 'text/html' }, 'mime'],
    ['tamanho que não confere', esquemaAudio, { ...audio, tamanho: 999 }, 'blob'],
    ['áudio grande demais', esquemaAudio, { ...audio, tamanho: LIMITES.bytesAudio + 1 }, 'tamanho'],
    ['duração infinita', esquemaAudio, { ...audio, duracao: Infinity }, 'duracao'],
    ['blob que não é arquivo', esquemaAudio, { ...audio, blob: {} }, 'blob'],
  ])('%s', (_, esquema, dado, campo) => {
    const problemas = esquema.safeParse(dado).error?.issues ?? [];
    expect(problemas.map((p) => p.path.join('.'))).toContain(campo);
  });
});

it('apara espaços e devolve mensagem em português', () => {
  expect(esquemaMateria.parse({ ...materia, nome: '  Física ' }).nome).toBe('Física');
  expect(esquemaMateria.safeParse({ ...materia, nome: '' }).error?.issues[0]?.message).toBe(
    'Nome da matéria: preencha este campo.',
  );
  expect(esquemaMateria.safeParse({ ...materia, nome: 1 }).error?.issues[0]?.message).toBe(
    'Valor inválido.',
  );
});
