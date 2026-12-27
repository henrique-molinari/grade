import { esquemaQuestao } from '@/models/questao';
import { banco } from './banco';
import { itensDaMateria } from './itensDaMateria';
import { compararTexto } from './leitura';

export const repositorioQuestoes = itensDaMateria(banco.questoes, esquemaQuestao, (a, b) =>
  compararTexto(a.enunciado, b.enunciado),
);
