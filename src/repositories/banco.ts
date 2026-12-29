import Dexie, { type Table } from 'dexie';
import type { Audio } from '@/models/audio';
import type { Bloco } from '@/models/bloco';
import type { Materia } from '@/models/materia';
import type { Questao } from '@/models/questao';
import type { Resumo } from '@/models/resumo';
import type { Tarefa } from '@/models/tarefa';
import type { Tentativa } from '@/models/tentativa';
import { nomeDoBanco } from './sessao';

export class Banco extends Dexie {
  declare readonly materias: Table<Materia, string>;
  declare readonly tarefas: Table<Tarefa, string>;
  declare readonly resumos: Table<Resumo, string>;
  declare readonly blocos: Table<Bloco, string>;
  declare readonly questoes: Table<Questao, string>;
  declare readonly tentativas: Table<Tentativa, string>;
  declare readonly audios: Table<Audio, string>;

  constructor(nome: string) {
    super(nome);
    // Versão publicada não se edita: mudança de esquema entra como version(2) com upgrade().
    // Toda tabela além de materias precisa do índice materiaId, usado na exclusão em cascata.
    this.version(1).stores({
      materias: 'id',
      tarefas: 'id, materiaId',
      resumos: 'id, materiaId',
      blocos: 'id, materiaId',
      questoes: 'id, materiaId',
      tentativas: 'id, materiaId',
      audios: 'id, materiaId',
    });
  }
}

export const banco = new Banco(nomeDoBanco());
