import { esquemaTentativa, type Tentativa } from '@/models/tentativa';
import { banco } from './banco';
import { itensDaMateria } from './itensDaMateria';

const base = itensDaMateria(banco.tentativas, esquemaTentativa, (a, b) =>
  a.realizadaEm < b.realizadaEm ? 1 : -1,
);

/** Histórico: só registra e lista; sai do banco junto com a matéria. */
export const repositorioTentativas = {
  /** Da mais recente para a mais antiga. */
  listar: base.listar,
  excluirInvalidas: base.excluirInvalidos,
  registrar: (
    dados: Omit<Tentativa, 'id' | 'realizadaEm'>,
    agora = new Date(),
  ): Promise<Tentativa> => base.criar({ ...dados, realizadaEm: agora.toISOString() }),
};
