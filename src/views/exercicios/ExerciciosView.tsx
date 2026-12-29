import { useState } from 'react';
import { useOutletContext } from 'react-router';
import type { Materia } from '@/models/materia';
import type { Questao } from '@/models/questao';
import { useExercicios } from '@/viewmodels/useExercicios';
import botoes from '@/views/comum/Botao.module.css';
import { Dialogo } from '@/views/comum/Dialogo';
import lista from '@/views/comum/Lista.module.css';
import { Mensagem } from '@/views/comum/Mensagem';
import { RegistrosInvalidos } from '@/views/comum/RegistrosInvalidos';
import estilos from './Exercicios.module.css';
import { FormularioQuestao } from './FormularioQuestao';
import { PraticaQuestoes } from './PraticaQuestoes';

type Janela = { tipo: 'criar' } | { tipo: 'editar' | 'excluir'; questao: Questao };

const dataHora = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' });

export function ExerciciosView() {
  const materia = useOutletContext<Materia>();
  const exercicios = useExercicios(materia.id);
  const { questoes, tentativas, pratica } = exercicios;
  const [janela, definirJanela] = useState<Janela>();
  const fechar = () => {
    definirJanela(undefined);
  };

  if (exercicios.erro) {
    return <Mensagem titulo="Não foi possível abrir os exercícios.">{exercicios.erro}</Mensagem>;
  }
  if (!questoes) return <p>Carregando…</p>;

  return (
    <>
      {exercicios.falha && (
        <p role="alert" className={lista.alerta}>
          {exercicios.falha}
        </p>
      )}
      {exercicios.naoRegistrado && (
        <div role="alert" className={lista.alerta}>
          <p>O resultado não foi guardado. {exercicios.naoRegistrado}</p>
          <button type="button" className={botoes.secundario} onClick={exercicios.registrarDeNovo}>
            Tentar registrar de novo
          </button>
        </div>
      )}
      <RegistrosInvalidos
        quantidade={exercicios.questoesInvalidas}
        aoApagar={exercicios.apagarQuestoesInvalidas}
      />
      <RegistrosInvalidos
        quantidade={exercicios.tentativasInvalidas}
        aoApagar={exercicios.apagarTentativasInvalidas}
      />
      {pratica ? (
        <PraticaQuestoes
          key={pratica.numero}
          pratica={pratica}
          incompleta={exercicios.incompleta}
          responder={exercicios.responder}
          corrigir={exercicios.corrigir}
          praticar={exercicios.praticar}
          encerrar={exercicios.encerrar}
        />
      ) : (
        <>
          <div className={lista.barra}>
            <button
              type="button"
              className={botoes.principal}
              onClick={() => {
                definirJanela({ tipo: 'criar' });
              }}
            >
              Nova questão
            </button>
            {questoes.length > 0 && (
              <button type="button" className={botoes.secundario} onClick={exercicios.praticar}>
                Praticar
              </button>
            )}
          </div>
          {questoes.length === 0 && <p>Nenhuma questão nesta matéria.</p>}
          <ul className={estilos.lista}>
            {questoes.map((questao) => (
              <li key={questao.id} className={estilos.questao}>
                <h2>{questao.enunciado}</h2>
                <ol>
                  {questao.alternativas.map((alternativa, posicao) => (
                    <li key={alternativa}>
                      {alternativa}
                      {posicao === questao.correta && <strong> (correta)</strong>}
                    </li>
                  ))}
                </ol>
                <div className={estilos.linha}>
                  <button
                    type="button"
                    className={botoes.secundario}
                    aria-label={`Editar ${questao.enunciado}`}
                    onClick={() => {
                      definirJanela({ tipo: 'editar', questao });
                    }}
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    className={botoes.secundario}
                    aria-label={`Excluir ${questao.enunciado}`}
                    onClick={() => {
                      definirJanela({ tipo: 'excluir', questao });
                    }}
                  >
                    Excluir
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
      {tentativas.length > 0 && (
        <section aria-label="Histórico" className={estilos.historico}>
          <h2>Histórico</h2>
          <ul>
            {tentativas.map(({ id, realizadaEm, acertos, total }) => (
              <li key={id}>
                <time dateTime={realizadaEm}>{dataHora.format(new Date(realizadaEm))}</time>:{' '}
                {acertos} de {total} ({Math.round((acertos / total) * 100)}%)
              </li>
            ))}
          </ul>
        </section>
      )}
      {(janela?.tipo === 'criar' || janela?.tipo === 'editar') && (
        <FormularioQuestao
          questao={janela.tipo === 'editar' ? janela.questao : undefined}
          aoSalvar={(dados) =>
            janela.tipo === 'editar'
              ? exercicios.editar(janela.questao.id, dados)
              : exercicios.criar(dados)
          }
          aoFechar={fechar}
        />
      )}
      {janela?.tipo === 'excluir' && (
        <Dialogo
          titulo="Excluir questão?"
          confirmar="Excluir"
          aoConfirmar={() => exercicios.excluir(janela.questao.id)}
          aoFechar={fechar}
        >
          <p>“{janela.questao.enunciado}” será excluída. Não dá para desfazer.</p>
        </Dialogo>
      )}
    </>
  );
}
