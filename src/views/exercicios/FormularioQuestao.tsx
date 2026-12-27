import { useRef, useState } from 'react';
import type { Questao } from '@/models/questao';
import { LIMITES } from '@/models/validacao';
import type { DadosQuestao } from '@/viewmodels/useExercicios';
import botoes from '@/views/comum/Botao.module.css';
import { AreaTexto, Campo } from '@/views/comum/Campo';
import { Dialogo } from '@/views/comum/Dialogo';
import estilos from './Exercicios.module.css';

interface Props {
  /** Ausente para criar. */
  questao: Questao | undefined;
  aoSalvar: (dados: DadosQuestao) => Promise<string | null>;
  aoFechar: () => void;
}

export function FormularioQuestao({ questao, aoSalvar, aoFechar }: Props) {
  const [enunciado, definirEnunciado] = useState(questao?.enunciado ?? '');
  // A chave mantém cada campo com o seu texto quando outra alternativa é removida.
  const [alternativas, definirAlternativas] = useState(() =>
    (questao?.alternativas ?? ['', '']).map((texto, chave) => ({ chave, texto })),
  );
  const [correta, definirCorreta] = useState(() => questao?.correta);
  const proximaChave = useRef(alternativas.length);
  const chaveCorreta = useRef(questao?.correta);

  const marcar = (posicao: number) => {
    chaveCorreta.current = alternativas[posicao]?.chave;
    definirCorreta(posicao);
  };

  const remover = (chave: number) => {
    const restantes = alternativas.filter((a) => a.chave !== chave);
    definirAlternativas(restantes);
    const posicao = restantes.findIndex((a) => a.chave === chaveCorreta.current);
    definirCorreta(posicao < 0 ? undefined : posicao);
  };

  return (
    <Dialogo
      titulo={questao ? 'Editar questão' : 'Nova questão'}
      confirmar={questao ? 'Salvar' : 'Adicionar'}
      aoConfirmar={() =>
        aoSalvar({
          enunciado,
          alternativas: alternativas.map((a) => a.texto),
          correta: correta ?? -1,
        })
      }
      aoFechar={aoFechar}
    >
      <AreaTexto
        rotulo="Enunciado"
        rows={3}
        maxLength={LIMITES.enunciado}
        value={enunciado}
        autoFocus
        onChange={(evento) => {
          definirEnunciado(evento.target.value);
        }}
      />
      {alternativas.map(({ chave, texto }, posicao) => (
        <div key={chave} className={estilos.alternativa}>
          <Campo
            rotulo={`Alternativa ${String(posicao + 1)}`}
            maxLength={LIMITES.alternativa}
            value={texto}
            onChange={(evento) => {
              const novo = evento.target.value;
              definirAlternativas((atuais) =>
                atuais.map((a) => (a.chave === chave ? { chave, texto: novo } : a)),
              );
            }}
          />
          <div className={estilos.linha}>
            <label className={estilos.escolha}>
              <input
                type="radio"
                name="correta"
                aria-label={`Correta: alternativa ${String(posicao + 1)}`}
                checked={correta === posicao}
                onChange={() => {
                  marcar(posicao);
                }}
              />
              Correta
            </label>
            {alternativas.length > LIMITES.minAlternativas && (
              <button
                type="button"
                className={botoes.secundario}
                aria-label={`Remover alternativa ${String(posicao + 1)}`}
                onClick={() => {
                  remover(chave);
                }}
              >
                Remover
              </button>
            )}
          </div>
        </div>
      ))}
      {alternativas.length < LIMITES.maxAlternativas && (
        <button
          type="button"
          className={botoes.secundario}
          onClick={() => {
            const chave = proximaChave.current++;
            definirAlternativas((atuais) => [...atuais, { chave, texto: '' }]);
          }}
        >
          Adicionar alternativa
        </button>
      )}
    </Dialogo>
  );
}
