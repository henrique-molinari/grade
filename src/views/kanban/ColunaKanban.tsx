import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import type { ReactNode } from 'react';
import { ROTULO_STATUS, type StatusTarefa } from '@/models/tarefa';
import estilos from './Kanban.module.css';

interface Props {
  status: StatusTarefa;
  ids: string[];
  children: ReactNode;
}

export function ColunaKanban({ status, ids, children }: Props) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  const idTitulo = `coluna-${status}`;

  return (
    <section
      ref={setNodeRef}
      className={isOver ? `${String(estilos.coluna)} ${String(estilos.alvo)}` : estilos.coluna}
      aria-labelledby={idTitulo}
    >
      <h2 id={idTitulo}>
        {ROTULO_STATUS[status]} <span className={estilos.contagem}>({ids.length})</span>
      </h2>
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        <ul className={estilos.cartoes}>{children}</ul>
      </SortableContext>
    </section>
  );
}
