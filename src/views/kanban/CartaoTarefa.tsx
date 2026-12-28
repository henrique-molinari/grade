import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { CSSProperties } from 'react';
import type { Coluna, Quadro } from '@/models/quadro';
import { dataCurta } from '@/models/semana';
import type { Tarefa } from '@/models/tarefa';
import botoes from '@/views/comum/Botao.module.css';
import estilos from './Kanban.module.css';

interface Props {
  tarefa: Tarefa;
  colunas: Coluna[];
  exibicao: Quadro['cartao'];
  estilo: CSSProperties;
  posicao: number;
  total: number;
  aberto: boolean;
  aoAlternar: () => void;
  aoMover: (status: string, posicao: number) => void;
  aoEditar: () => void;
  aoExcluir: () => void;
}

export function idDoSeletor(tarefaId: string): string {
  return `mover-${tarefaId}`;
}

export function CartaoTarefa({
  tarefa,
  colunas,
  exibicao,
  estilo,
  posicao,
  total,
  aberto,
  aoAlternar,
  aoMover,
  aoEditar,
  aoExcluir,
}: Props) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: tarefa.id, attributes: { roleDescription: 'cartão arrastável' } });
  const { titulo, prazo, status, descricao } = tarefa;

  return (
    // O cartão inteiro arrasta (no toque, segurando); o teclado usa só a alça.
    <li
      ref={setNodeRef}
      className={
        isDragging ? `${String(estilos.cartao)} ${String(estilos.arrastando)}` : estilos.cartao
      }
      style={{ ...estilo, transform: CSS.Translate.toString(transform), transition }}
      {...listeners}
    >
      <div className={estilos.topo}>
        <button
          type="button"
          ref={setActivatorNodeRef}
          className={estilos.alca}
          {...attributes}
          aria-label={`Arrastar ${titulo}`}
        >
          <span aria-hidden="true">⠿</span>
        </button>
        <div className={estilos.texto}>
          <h3>{titulo}</h3>
          {exibicao === 'completo' && (
            <>
              {descricao && <p className={estilos.descricao}>{descricao}</p>}
              {prazo && (
                <p className={estilos.prazo}>
                  Prazo: <time dateTime={prazo}>{dataCurta(prazo)}</time>
                </p>
              )}
            </>
          )}
        </div>
        <button
          type="button"
          className={estilos.alca}
          aria-label={`Ações de ${titulo}`}
          aria-expanded={aberto}
          onClick={aoAlternar}
        >
          <span aria-hidden="true">⋯</span>
        </button>
      </div>
      {aberto && (
        <div className={estilos.controles}>
          <select
            id={idDoSeletor(tarefa.id)}
            className={estilos.seletor}
            aria-label={`Coluna de ${titulo}`}
            value={status}
            onChange={(evento) => {
              // Vai para o fim da coluna escolhida.
              aoMover(evento.target.value, Number.MAX_SAFE_INTEGER);
            }}
          >
            {colunas.map((opcao) => (
              <option key={opcao.id} value={opcao.id}>
                {opcao.nome}
              </option>
            ))}
          </select>
          <button
            type="button"
            className={botoes.secundario}
            aria-label={`Subir ${titulo}`}
            disabled={posicao === 0}
            onClick={() => {
              aoMover(status, posicao - 1);
            }}
          >
            <span aria-hidden="true">↑</span>
          </button>
          <button
            type="button"
            className={botoes.secundario}
            aria-label={`Descer ${titulo}`}
            disabled={posicao === total - 1}
            onClick={() => {
              aoMover(status, posicao + 1);
            }}
          >
            <span aria-hidden="true">↓</span>
          </button>
          <button
            type="button"
            className={botoes.secundario}
            aria-label={`Editar ${titulo}`}
            onClick={aoEditar}
          >
            Editar
          </button>
          <button
            type="button"
            className={botoes.secundario}
            aria-label={`Excluir ${titulo}`}
            onClick={aoExcluir}
          >
            Excluir
          </button>
        </div>
      )}
    </li>
  );
}
