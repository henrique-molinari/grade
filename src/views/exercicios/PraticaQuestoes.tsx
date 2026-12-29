import { acertou } from '@/models/questao';
import type { useExercicios } from '@/viewmodels/useExercicios';
import botoes from '@/views/comum/Botao.module.css';
import lista from '@/views/comum/Lista.module.css';
import estilos from './Exercicios.module.css';

type Props = Pick<
  ReturnType<typeof useExercicios>,
  'incompleta' | 'responder' | 'corrigir' | 'praticar' | 'encerrar'
> & { pratica: NonNullable<ReturnType<typeof useExercicios>['pratica']> };

export function PraticaQuestoes({
  pratica,
  incompleta,
  responder,
  corrigir,
  praticar,
  encerrar,
}: Props) {
  const { questoes, respostas, acertos } = pratica;
  const corrigida = acertos !== undefined;

  return (
    <form
      className={estilos.pratica}
      onSubmit={(evento) => {
        evento.preventDefault();
        corrigir();
      }}
    >
      {questoes.map((questao, numero) => (
        <fieldset key={questao.id} className={estilos.questao}>
          <legend>
            {numero + 1}. {questao.enunciado}
          </legend>
          {questao.alternativas.map((alternativa, posicao) => (
            <label key={alternativa} className={estilos.escolha}>
              <input
                type="radio"
                name={questao.id}
                checked={respostas[questao.id] === posicao}
                disabled={corrigida}
                onChange={() => {
                  responder(questao.id, posicao);
                }}
              />
              {alternativa}
            </label>
          ))}
          {corrigida && (
            <p className={estilos.correcao}>
              {acertou(questao, respostas)
                ? '✓ Você acertou.'
                : `✗ Você errou. Resposta certa: ${questao.alternativas[questao.correta] ?? ''}`}
            </p>
          )}
        </fieldset>
      ))}
      {incompleta && (
        <p role="alert" className={lista.alerta}>
          Responda todas as questões antes de corrigir.
        </p>
      )}
      <p role="status" className={estilos.resultado}>
        {corrigida && `Resultado: ${String(acertos)} de ${String(questoes.length)}.`}
      </p>
      <div className={estilos.linha}>
        {/* Chaves diferentes: o clique em "Corrigir" não pode virar clique no botão seguinte. */}
        {corrigida ? (
          <button key="de-novo" type="button" className={botoes.principal} onClick={praticar}>
            Praticar de novo
          </button>
        ) : (
          <button key="corrigir" type="submit" className={botoes.principal}>
            Corrigir
          </button>
        )}
        <button type="button" className={botoes.secundario} onClick={encerrar}>
          {corrigida ? 'Voltar às questões' : 'Cancelar'}
        </button>
      </div>
    </form>
  );
}
