import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import type { CSSProperties, ReactNode } from 'react';
import type { Coluna } from '@/models/quadro';
import estilos from './Kanban.module.css';

interface Props {
  coluna: Coluna;
  ids: string[];
  estilo: CSSProperties;
  aoAdicionar: () => void;
  children: ReactNode;
}

export function ColunaKanban({ coluna, ids, estilo, aoAdicionar, children }: Props) {
  const { setNodeRef, isOver } = useDroppable({ id: coluna.id });
  const idTitulo = `coluna-${coluna.id}`;

  return (
    <section
      ref={setNodeRef}
      className={isOver ? `${String(estilos.coluna)} ${String(estilos.alvo)}` : estilos.coluna}
      aria-labelledby={idTitulo}
      style={estilo}
    >
      <div className={estilos.cabecalho}>
        <h2 id={idTitulo}>
          {coluna.nome} <span className={estilos.contagem}>({ids.length})</span>
        </h2>
        <button
          type="button"
          className={estilos.mais}
          aria-label={`Adicionar em ${coluna.nome}`}
          onClick={aoAdicionar}
        >
          <span aria-hidden="true">+</span>
        </button>
      </div>
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        <ul className={estilos.cartoes}>{children}</ul>
      </SortableContext>
    </section>
  );
}
