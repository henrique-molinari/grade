import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ROTULO_STATUS, STATUS_TAREFA, type StatusTarefa, type Tarefa } from '@/models/tarefa';
import botoes from '@/views/comum/Botao.module.css';
import estilos from './Kanban.module.css';

interface Props {
  tarefa: Tarefa;
  posicao: number;
  total: number;
  aoMover: (status: StatusTarefa, posicao: number) => void;
  aoEditar: () => void;
  aoExcluir: () => void;
}

/** AAAA-MM-DD em DD/MM/AAAA, sem passar por Date para o fuso não mudar o dia. */
function dataCurta(dia: string): string {
  return dia.split('-').reverse().join('/');
}

export function idDoSeletor(tarefaId: string): string {
  return `mover-${tarefaId}`;
}

export function CartaoTarefa({ tarefa, posicao, total, aoMover, aoEditar, aoExcluir }: Props) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: tarefa.id, attributes: { roleDescription: 'cartão arrastável' } });
  const { titulo, prazo, status } = tarefa;

  return (
    <li
      ref={setNodeRef}
      className={
        isDragging ? `${String(estilos.cartao)} ${String(estilos.arrastando)}` : estilos.cartao
      }
      style={{ transform: CSS.Translate.toString(transform), transition }}
    >
      <div className={estilos.topo}>
        <button
          type="button"
          ref={setActivatorNodeRef}
          className={estilos.alca}
          {...attributes}
          {...listeners}
          aria-label={`Arrastar ${titulo}`}
        >
          <span aria-hidden="true">⠿</span>
        </button>
        <div className={estilos.texto}>
          <h3>{titulo}</h3>
          {prazo && (
            <p>
              Prazo: <time dateTime={prazo}>{dataCurta(prazo)}</time>
            </p>
          )}
        </div>
      </div>
      <div className={estilos.controles}>
        <select
          id={idDoSeletor(tarefa.id)}
          className={estilos.seletor}
          aria-label={`Coluna de ${titulo}`}
          value={status}
          onChange={(evento) => {
            // Vai para o fim da coluna escolhida.
            aoMover(evento.target.value as StatusTarefa, Number.MAX_SAFE_INTEGER);
          }}
        >
          {STATUS_TAREFA.map((opcao) => (
            <option key={opcao} value={opcao}>
              {ROTULO_STATUS[opcao]}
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
    </li>
  );
}
