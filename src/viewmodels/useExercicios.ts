import { useCallback, useState } from 'react';
import { contarAcertos, type Questao, type Respostas } from '@/models/questao';
import { LIMITES } from '@/models/validacao';
import { repositorioQuestoes } from '@/repositories/questoes';
import { repositorioTentativas } from '@/repositories/tentativas';
import { useConsulta } from './useConsulta';

export type DadosQuestao = Pick<Questao, 'enunciado' | 'alternativas' | 'correta'>;

/** Uma rodada: as questões como estavam ao começar. "acertos" aparece depois da correção. */
interface Pratica {
  numero: number;
  questoes: Questao[];
  respostas: Respostas;
  acertos?: number;
}

export function useExercicios(materiaId: string) {
  const consulta = useCallback(async () => {
    const [questoes, tentativas] = await Promise.all([
      repositorioQuestoes.listar(materiaId),
      repositorioTentativas.listar(materiaId),
    ]);
    return { questoes, tentativas };
  }, [materiaId]);
  const { dados, erro, falha, gravar, agir } = useConsulta(consulta);
  const [pratica, definirPratica] = useState<Pratica>();
  const [incompleta, definirIncompleta] = useState(false);
  const [naoRegistrado, definirNaoRegistrado] = useState<{
    total: number;
    acertos: number;
    mensagem: string;
  }>();

  const registrar = async (total: number, acertos: number) => {
    definirNaoRegistrado(undefined);
    const mensagem = await gravar(() =>
      repositorioTentativas.registrar({ materiaId, total, acertos }),
    );
    if (mensagem) definirNaoRegistrado({ total, acertos, mensagem });
  };

  const praticar = () => {
    if (!dados) return;
    definirIncompleta(false);
    definirPratica((anterior) => ({
      numero: (anterior?.numero ?? 0) + 1,
      questoes: dados.questoes.itens.slice(0, LIMITES.questoesPorTentativa),
      respostas: {},
    }));
  };

  return {
    questoes: dados?.questoes.itens,
    tentativas: dados?.tentativas.itens ?? [],
    questoesInvalidas: dados?.questoes.invalidos ?? 0,
    tentativasInvalidas: dados?.tentativas.invalidos ?? 0,
    erro,
    falha,
    pratica,
    /** Resultado corrigido que não pôde ser guardado. */
    naoRegistrado: naoRegistrado?.mensagem,
    registrarDeNovo: () => {
      if (naoRegistrado) void registrar(naoRegistrado.total, naoRegistrado.acertos);
    },
    /** Pediram a correção com questão sem resposta. */
    incompleta,
    praticar,
    encerrar: () => {
      definirPratica(undefined);
    },
    responder: (questaoId: string, posicao: number) => {
      definirIncompleta(false);
      definirPratica(
        (atual) => atual && { ...atual, respostas: { ...atual.respostas, [questaoId]: posicao } },
      );
    },
    corrigir: () => {
      if (!pratica || pratica.acertos !== undefined) return;
      const { questoes, respostas } = pratica;
      if (questoes.some((questao) => respostas[questao.id] === undefined)) {
        definirIncompleta(true);
        return;
      }
      const acertos = contarAcertos(questoes, respostas);
      definirPratica({ ...pratica, acertos });
      void registrar(questoes.length, acertos);
    },
    criar: (questao: DadosQuestao) =>
      gravar(() => repositorioQuestoes.criar({ ...questao, materiaId })),
    editar: (id: string, questao: DadosQuestao) =>
      gravar(() => repositorioQuestoes.atualizar(id, questao)),
    excluir: (id: string) => gravar(() => repositorioQuestoes.excluir(id)),
    apagarQuestoesInvalidas: () => agir(() => repositorioQuestoes.excluirInvalidos(materiaId)),
    apagarTentativasInvalidas: () => agir(() => repositorioTentativas.excluirInvalidas(materiaId)),
  };
}
