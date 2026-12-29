import {
  type Audio,
  BYTES_DA_ASSINATURA,
  conteudoConfere,
  esquemaAudio,
  passaDoTeto,
} from '@/models/audio';
import { banco } from './banco';
import { ErroPersistencia, executar } from './erros';
import { itensDaMateria } from './itensDaMateria';
import { compararTexto } from './leitura';

const base = itensDaMateria(banco.audios, esquemaAudio, (a, b) => compararTexto(a.nome, b.nome));

export async function conferirConteudo(blob: Blob): Promise<void> {
  const inicio = new Uint8Array(await blob.slice(0, BYTES_DA_ASSINATURA).arrayBuffer());
  if (!conteudoConfere(blob.type, inicio)) throw new ErroPersistencia('formatoAudio');
}

/** Bytes ocupados por todos os áudios, inclusive registros corrompidos que tenham arquivo. */
export async function bytesGuardados(): Promise<number> {
  let total = 0;
  await banco.audios.each((audio) => {
    if ((audio.blob as unknown) instanceof Blob) total += audio.blob.size;
  });
  return total;
}

export const repositorioAudios = {
  listar: base.listar,
  excluir: base.excluir,
  excluirInvalidos: base.excluirInvalidos,
  usoTotal: (): Promise<number> => executar(bytesGuardados),
  /** Formato e tamanho vêm do próprio arquivo. */
  criar: (dados: Pick<Audio, 'materiaId' | 'nome' | 'blob' | 'duracao'>): Promise<Audio> =>
    executar(async () => {
      // Antes da transação: ler o arquivo dentro dela a encerraria.
      await conferirConteudo(dados.blob);
      return banco.transaction('rw', banco.materias, banco.audios, async () => {
        if (passaDoTeto((await bytesGuardados()) + dados.blob.size)) {
          throw new ErroPersistencia('limiteAudio');
        }
        return base.criar({ ...dados, mime: dados.blob.type, tamanho: dados.blob.size });
      });
    }),
  renomear: (id: string, nome: string): Promise<Audio> => base.atualizar(id, { nome }),
};
