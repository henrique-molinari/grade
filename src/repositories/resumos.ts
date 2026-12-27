import { esquemaResumo } from '@/models/resumo';
import { banco } from './banco';
import { itensDaMateria } from './itensDaMateria';
import { compararTexto } from './leitura';

export const repositorioResumos = itensDaMateria(banco.resumos, esquemaResumo, (a, b) =>
  compararTexto(a.titulo, b.titulo),
);
