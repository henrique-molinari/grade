import { useState } from 'react';
import {
  MAX_COLUNAS,
  MIN_COLUNAS,
  PARTES_DO_QUADRO,
  type ParteDoQuadro,
  type Quadro,
} from '@/models/quadro';
import { Dialogo } from '@/views/comum/Dialogo';
import estilos from './Kanban.module.css';

interface Props {
  quadro: Quadro;
  aoSalvar: (quadro: Quadro) => Promise<string | null>;
  aoFechar: () => void;
}

const LAYOUTS = [
  ['lado', 'Lado a lado (esteira)'],
  ['empilhado', 'Uma embaixo da outra'],
] as const;
const CARTOES = [
  ['titulo', 'Só o título'],
  ['completo', 'Título, descrição e prazo'],
] as const;

export function PersonalizarQuadro({ quadro, aoSalvar, aoFechar }: Props) {
  const [rascunho, definirRascunho] = useState(quadro);
  const { colunas } = rascunho;
  const mudarColunas = (novas: Quadro['colunas']) => {
    definirRascunho({ ...rascunho, colunas: novas });
  };
  const mudarCor = (parte: ParteDoQuadro, cor: string | undefined) => {
    definirRascunho({ ...rascunho, cores: { ...rascunho.cores, [parte]: cor } });
  };
  const trocar = (de: number, para: number) => {
    const novas = [...colunas];
    const [movida] = novas.splice(de, 1);
    if (movida) novas.splice(para, 0, movida);
    mudarColunas(novas);
  };

  const opcoes = <T extends string>(
    legenda: string,
    lista: readonly (readonly [T, string])[],
    atual: T,
    aoEscolher: (valor: T) => void,
  ) => (
    <fieldset className={estilos.grupo}>
      <legend>{legenda}</legend>
      {lista.map(([valor, rotulo]) => (
        <label key={valor} className={estilos.escolha}>
          <input
            type="radio"
            name={legenda}
            checked={atual === valor}
            onChange={() => {
              aoEscolher(valor);
            }}
          />
          {rotulo}
        </label>
      ))}
    </fieldset>
  );

  return (
    <Dialogo
      titulo="Personalizar quadro"
      confirmar="Salvar"
      aoConfirmar={() => aoSalvar(rascunho)}
      aoFechar={aoFechar}
    >
      {opcoes('Disposição das etapas', LAYOUTS, rascunho.layout, (layout) => {
        definirRascunho({ ...rascunho, layout });
      })}
      {opcoes('O que o cartão mostra', CARTOES, rascunho.cartao, (cartao) => {
        definirRascunho({ ...rascunho, cartao });
      })}
      <fieldset className={estilos.grupo}>
        <legend>Etapas, em ordem</legend>
        {colunas.map((coluna, posicao) => (
          <div key={coluna.id} className={estilos.etapa}>
            <input
              aria-label={`Nome da etapa ${String(posicao + 1)}`}
              value={coluna.nome}
              maxLength={30}
              onChange={(evento) => {
                const nome = evento.target.value;
                mudarColunas(colunas.map((c) => (c.id === coluna.id ? { ...c, nome } : c)));
              }}
            />
            <input
              type="color"
              className={estilos.cor}
              aria-label={`Cor da etapa ${coluna.nome}`}
              title="Cor desta etapa"
              value={coluna.cor ?? rascunho.cores?.fundoEtapa ?? '#ebeafd'}
              onChange={(evento) => {
                const cor = evento.target.value;
                mudarColunas(colunas.map((c) => (c.id === coluna.id ? { ...c, cor } : c)));
              }}
            />
            <button
              type="button"
              aria-label={`Antecipar ${coluna.nome}`}
              disabled={posicao === 0}
              onClick={() => {
                trocar(posicao, posicao - 1);
              }}
            >
              ↑
            </button>
            <button
              type="button"
              aria-label={`Adiar ${coluna.nome}`}
              disabled={posicao === colunas.length - 1}
              onClick={() => {
                trocar(posicao, posicao + 1);
              }}
            >
              ↓
            </button>
            <button
              type="button"
              aria-label={`Remover ${coluna.nome}`}
              disabled={colunas.length <= MIN_COLUNAS}
              onClick={() => {
                mudarColunas(colunas.filter((c) => c.id !== coluna.id));
              }}
            >
              ×
            </button>
          </div>
        ))}
        <button
          type="button"
          className={estilos.adicionar}
          disabled={colunas.length >= MAX_COLUNAS}
          onClick={() => {
            mudarColunas([...colunas, { id: crypto.randomUUID(), nome: 'Nova etapa' }]);
          }}
        >
          Adicionar etapa
        </button>
        <p>A última etapa conta como concluída. Tarefas de etapas removidas vão para a primeira.</p>
      </fieldset>
      <fieldset className={estilos.grupo}>
        <legend>Cores</legend>
        {PARTES_DO_QUADRO.map(([parte, rotulo]) => (
          <div key={parte} className={estilos.linhaCor}>
            <label>
              <input
                type="color"
                className={estilos.cor}
                value={rascunho.cores?.[parte] ?? '#808080'}
                onChange={(evento) => {
                  mudarCor(parte, evento.target.value);
                }}
              />
              {rotulo}
            </label>
            {rascunho.cores?.[parte] ? (
              <button
                type="button"
                className={estilos.adicionar}
                aria-label={`Usar a cor do tema em ${rotulo}`}
                onClick={() => {
                  mudarCor(parte, undefined);
                }}
              >
                Padrão
              </button>
            ) : (
              <span>cor do tema</span>
            )}
          </div>
        ))}
        <button
          type="button"
          className={estilos.adicionar}
          onClick={() => {
            definirRascunho({
              ...rascunho,
              cores: undefined,
              colunas: colunas.map(({ id, nome }) => ({ id, nome })),
            });
          }}
        >
          Restaurar todas as cores
        </button>
      </fieldset>
    </Dialogo>
  );
}
