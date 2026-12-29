import {
  closestCorners,
  type CollisionDetection,
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  MouseSensor,
  pointerWithin,
  TouchSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router';
import type { Materia } from '@/models/materia';
import type { Tarefa } from '@/models/tarefa';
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
import { estiloDoCartao, estiloDoFundo } from './estiloDoQuadro';
import { FormularioTarefa } from './FormularioTarefa';
import { PersonalizarQuadro } from './PersonalizarQuadro';
import estilos from './Kanban.module.css';

type Janela =
  | { tipo: 'criar'; status?: string }
  | { tipo: 'personalizar' }
  | { tipo: 'editar' | 'excluir'; tarefa: Tarefa };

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
  const doQuadro = useKanban(materia.id, materia);
  const { quadro, tarefas, invalidas, erro, falha, aviso } = doQuadro;
  const { criar, editar, excluir, mover, apagarInvalidas, personalizar } = doQuadro;
  const [abertas, definirAbertas] = useState<ReadonlySet<string>>(new Set());
  const [janela, definirJanela] = useState<Janela>();
  const fechar = () => {
    definirJanela(undefined);
  };
  const sensores = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    // Segurar antes de arrastar deixa o dedo continuar rolando a tela.
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 8 } }),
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
    quadro.colunas.find((c) => c.id === id)?.nome ??
    'item';

  const soltar = ({ active, over }: DragEndEvent) => {
    const destino =
      over &&
      destinoDoArraste(
        tarefas,
        String(active.id),
        String(over.id),
        quadro.colunas.map((c) => c.id),
      );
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
        <button
          type="button"
          className={botoes.secundario}
          onClick={() => {
            definirJanela({ tipo: 'personalizar' });
          }}
        >
          Personalizar quadro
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
        <div
          className={
            quadro.layout === 'empilhado'
              ? `${String(estilos.quadro)} ${String(estilos.empilhado)}`
              : estilos.quadro
          }
        >
          {quadro.colunas.map((etapa) => {
            const coluna = tarefas.filter((t) => t.status === etapa.id);
            return (
              <ColunaKanban
                key={etapa.id}
                coluna={etapa}
                ids={coluna.map((t) => t.id)}
                estilo={estiloDoFundo(
                  'etapa',
                  etapa.cor ?? quadro.cores?.fundoEtapa,
                  quadro.cores?.tituloEtapa,
                )}
                aoAdicionar={() => {
                  definirJanela({ tipo: 'criar', status: etapa.id });
                }}
              >
                {coluna.map((tarefa, posicao) => (
                  <CartaoTarefa
                    key={tarefa.id}
                    tarefa={tarefa}
                    colunas={quadro.colunas}
                    exibicao={quadro.cartao}
                    estilo={estiloDoCartao(quadro.cores)}
                    posicao={posicao}
                    total={coluna.length}
                    aberto={abertas.has(tarefa.id)}
                    aoAlternar={() => {
                      const novas = new Set(abertas);
                      if (!novas.delete(tarefa.id)) novas.add(tarefa.id);
                      definirAbertas(novas);
                    }}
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
            janela.tipo === 'editar'
              ? editar(janela.tarefa.id, dados)
              : criar(dados, janela.tipo === 'criar' ? janela.status : undefined)
          }
          aoFechar={fechar}
        />
      )}
      {janela?.tipo === 'personalizar' && (
        <PersonalizarQuadro quadro={quadro} aoSalvar={personalizar} aoFechar={fechar} />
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
