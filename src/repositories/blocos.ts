import { esquemaBloco } from '@/models/bloco';
import { banco } from './banco';
import { itensDaMateria } from './itensDaMateria';
import { compararTexto } from './leitura';

export const repositorioBlocos = itensDaMateria(
  banco.blocos,
  esquemaBloco,
  (a, b) => a.diaSemana - b.diaSemana || compararTexto(a.inicio, b.inicio),
);
