import { type Audio, esquemaAudio } from '@/models/audio';
import { banco } from './banco';
import { itensDaMateria } from './itensDaMateria';
import { compararTexto } from './leitura';

const base = itensDaMateria(banco.audios, esquemaAudio, (a, b) => compararTexto(a.nome, b.nome));

export const repositorioAudios = {
  listar: base.listar,
  excluir: base.excluir,
  /** Formato e tamanho vêm do próprio arquivo. */
  criar: (dados: Pick<Audio, 'materiaId' | 'nome' | 'blob' | 'duracao'>): Promise<Audio> =>
    base.criar({ ...dados, mime: dados.blob.type, tamanho: dados.blob.size }),
  renomear: (id: string, nome: string): Promise<Audio> => base.atualizar(id, { nome }),
};
