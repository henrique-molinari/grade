import {
  closestCorners,
  type CollisionDetection,
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  pointerWithin,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router';
import type { Materia } from '@/models/materia';
import { ROTULO_STATUS, STATUS_TAREFA, type Tarefa } from '@/models/tarefa';
import { destinoDoArraste } from '@/viewmodels/destinoDoArraste';
import { useKanban } from '@/viewmodels/useKanban';
import botoes from '@/views/comum/Botao.module.css';
import { Dialogo } from '@/views/comum/Dialogo';
import lista from '@/views/comum/Lista.module.css';
import { Mensagem } from '@/views/comum/Mensagem';
import { RegistrosInvalidos } from '@/views/comum/RegistrosInvalidos';
import { anuncios, instrucoes } from './anuncios';
import { CartaoTarefa, idDoSeletor } from './CartaoTarefa';
import { ColunaKanban } from './ColunaKanban';
import { FormularioTarefa } from './FormularioTarefa';
import estilos from './Kanban.module.css';

type Janela = { tipo: 'criar' } | { tipo: 'editar' | 'excluir'; tarefa: Tarefa };

/**
 * Vale o que está sob o ponteiro (inclusive coluna vazia); pelo teclado, sem ponteiro, o mais
 * próximo.
 */
const colisao: CollisionDetection = (argumentos) => {
  const sobPonteiro = pointerWithin(argumentos);
  return sobPonteiro.length > 0 ? sobPonteiro : closestCorners(argumentos);
};

export function KanbanView() {
  const materia = useOutletContext<Materia>();
  const { tarefas, invalidas, erro, falha, aviso, criar, editar, excluir, mover, apagarInvalidas } =
    useKanban(materia.id);
  const [janela, definirJanela] = useState<Janela>();
  const fechar = () => {
    definirJanela(undefined);
  };
  const sensores = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  // Mover pelos botões recria o cartão em outro lugar; o foco volta para ele depois. O pedido é
  // estado para entrar no mesmo desenho do movimento; numa ref, um efeito ainda pendente do
  // desenho anterior o gastaria no cartão antigo.
  const [focar, definirFocar] = useState<{ id: string }>();
  useEffect(() => {
    if (focar) document.getElementById(idDoSeletor(focar.id))?.focus();
  }, [focar]);

  if (erro) return <Mensagem titulo="Não foi possível abrir as tarefas.">{erro}</Mensagem>;
  if (!tarefas) return <p>Carregando…</p>;

  const nome = (id: string | number) =>
    tarefas.find((t) => t.id === id)?.titulo ??
    STATUS_TAREFA.flatMap((status) => (status === id ? [ROTULO_STATUS[status]] : []))[0] ??
    'item';

  const soltar = ({ active, over }: DragEndEvent) => {
    const destino = over && destinoDoArraste(tarefas, String(active.id), String(over.id));
    if (destino) void mover(String(active.id), destino.status, destino.posicao);
  };

  return (
    <>
      {falha && (
        <p role="alert" className={lista.alerta}>
          {falha}
        </p>
      )}
      <RegistrosInvalidos quantidade={invalidas} aoApagar={apagarInvalidas} />
      <div className={lista.barra}>
        <button
          type="button"
          className={botoes.principal}
          onClick={() => {
            definirJanela({ tipo: 'criar' });
          }}
        >
          Nova tarefa
        </button>
      </div>
      <p role="status" className={lista.somenteLeitor}>
        {aviso}
      </p>
      <DndContext
        sensors={sensores}
        collisionDetection={colisao}
        onDragEnd={soltar}
        accessibility={{ announcements: anuncios(nome), screenReaderInstructions: instrucoes }}
      >
        <div className={estilos.quadro}>
          {STATUS_TAREFA.map((status) => {
            const coluna = tarefas.filter((t) => t.status === status);
            return (
              <ColunaKanban key={status} status={status} ids={coluna.map((t) => t.id)}>
                {coluna.map((tarefa, posicao) => (
                  <CartaoTarefa
                    key={tarefa.id}
                    tarefa={tarefa}
                    posicao={posicao}
                    total={coluna.length}
                    aoMover={(destino, lugar) => {
                      definirFocar({ id: tarefa.id });
                      void mover(tarefa.id, destino, lugar);
                    }}
                    aoEditar={() => {
                      definirJanela({ tipo: 'editar', tarefa });
                    }}
                    aoExcluir={() => {
                      definirJanela({ tipo: 'excluir', tarefa });
                    }}
                  />
                ))}
              </ColunaKanban>
            );
          })}
        </div>
      </DndContext>
      {(janela?.tipo === 'criar' || janela?.tipo === 'editar') && (
        <FormularioTarefa
          tarefa={janela.tipo === 'editar' ? janela.tarefa : undefined}
          aoSalvar={(dados) =>
            janela.tipo === 'editar' ? editar(janela.tarefa.id, dados) : criar(dados)
          }
          aoFechar={fechar}
        />
      )}
      {janela?.tipo === 'excluir' && (
        <Dialogo
          titulo="Excluir tarefa?"
          confirmar="Excluir"
          aoConfirmar={() => excluir(janela.tarefa.id)}
          aoFechar={fechar}
        >
          <p>“{janela.tarefa.titulo}” será excluída. Não dá para desfazer.</p>
        </Dialogo>
      )}
    </>
  );
}
