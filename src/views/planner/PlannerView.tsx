import { useState } from 'react';
import { useOutletContext } from 'react-router';
import type { Bloco, Horario } from '@/models/bloco';
import type { Materia } from '@/models/materia';
import { dataCurta, DIAS_SEMANA } from '@/models/semana';
import { colunaDe, quadroDe } from '@/models/quadro';
import { usePlanner } from '@/viewmodels/usePlanner';
import botoes from '@/views/comum/Botao.module.css';
import { Dialogo } from '@/views/comum/Dialogo';
import lista from '@/views/comum/Lista.module.css';
import { Mensagem } from '@/views/comum/Mensagem';
import { RegistrosInvalidos } from '@/views/comum/RegistrosInvalidos';
import { FormularioBloco } from './FormularioBloco';
import estilos from './Planner.module.css';

type Janela = { tipo: 'criar' } | { tipo: 'editar' | 'excluir'; bloco: Bloco };

const nomeDoBloco = ({ diaSemana, inicio, fim }: Horario) =>
  `${DIAS_SEMANA[diaSemana] ?? ''}, ${inicio} às ${fim}`;

export function PlannerView() {
  const materia = useOutletContext<Materia>();
  const planner = usePlanner(materia.id);
  const { blocos, tarefas, dias, hoje } = planner;
  const [janela, definirJanela] = useState<Janela>();
  const fechar = () => {
    definirJanela(undefined);
  };

  if (planner.erro) {
    return <Mensagem titulo="Não foi possível abrir o planner.">{planner.erro}</Mensagem>;
  }
  if (!blocos) return <p>Carregando…</p>;

  // Linhas da grade: as horas em que algum bloco começa, iguais para todos os dias.
  const horas = [...new Set(blocos.map((bloco) => bloco.inicio.slice(0, 2)))].sort();

  return (
    <>
      {planner.falha && (
        <p role="alert" className={lista.alerta}>
          {planner.falha}
        </p>
      )}
      <RegistrosInvalidos quantidade={planner.invalidos} aoApagar={planner.apagarInvalidos} />
      <div className={lista.barra}>
        <button
          type="button"
          className={botoes.principal}
          onClick={() => {
            definirJanela({ tipo: 'criar' });
          }}
        >
          Novo horário
        </button>
        <div className={estilos.navegacao}>
          <button type="button" className={botoes.secundario} onClick={planner.semanaAnterior}>
            Semana anterior
          </button>
          <button
            type="button"
            className={botoes.secundario}
            disabled={planner.semanaAtual}
            onClick={planner.voltarParaAtual}
          >
            Semana atual
          </button>
          <button type="button" className={botoes.secundario} onClick={planner.proximaSemana}>
            Próxima semana
          </button>
        </div>
      </div>
      <h2 className={estilos.periodo} aria-live="polite">
        Semana de {dataCurta(dias[0] ?? '')} a {dataCurta(dias[6] ?? '')}
      </h2>
      <div className={estilos.grade}>
        {dias.map((dia, diaSemana) => {
          const doDia = blocos.filter((bloco) => bloco.diaSemana === diaSemana);
          const prazos = tarefas.filter((tarefa) => tarefa.prazo === dia);
          return (
            <section
              key={dia}
              className={estilos.dia}
              style={{ gridRow: `span ${String(horas.length + 2)}` }}
              aria-label={DIAS_SEMANA[diaSemana]}
            >
              <h3 aria-current={dia === hoje ? 'date' : undefined}>
                {DIAS_SEMANA[diaSemana]}
                <span>{dataCurta(dia).slice(0, 5)}</span>
              </h3>
              <div>
                {prazos.length > 0 && (
                  <ul className={estilos.prazos} aria-label="Tarefas com prazo">
                    {prazos.map((tarefa) => (
                      <li key={tarefa.id}>
                        Prazo: {tarefa.titulo} ({colunaDe(quadroDe(materia), tarefa.status).nome})
                      </li>
                    ))}
                  </ul>
                )}
                {doDia.length === 0 && <p className={estilos.vazio}>Sem horários</p>}
              </div>
              {horas.map((hora) => (
                <ul key={hora} className={estilos.faixa}>
                  {doDia
                    .filter((bloco) => bloco.inicio.startsWith(hora))
                    .map((bloco) => (
                      <li key={bloco.id} className={estilos.bloco}>
                        <p>
                          <time>{bloco.inicio}</time> às <time>{bloco.fim}</time>
                        </p>
                        {planner.sobrepoe(bloco, bloco.id) && (
                          <p className={estilos.sobreposto}>Sobrepõe outro horário</p>
                        )}
                        <div className={estilos.acoes}>
                          <button
                            type="button"
                            className={botoes.secundario}
                            aria-label={`Editar ${nomeDoBloco(bloco)}`}
                            onClick={() => {
                              definirJanela({ tipo: 'editar', bloco });
                            }}
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            className={botoes.secundario}
                            aria-label={`Excluir ${nomeDoBloco(bloco)}`}
                            onClick={() => {
                              definirJanela({ tipo: 'excluir', bloco });
                            }}
                          >
                            Excluir
                          </button>
                        </div>
                      </li>
                    ))}
                </ul>
              ))}
            </section>
          );
        })}
      </div>
      {(janela?.tipo === 'criar' || janela?.tipo === 'editar') && (
        <FormularioBloco
          bloco={janela.tipo === 'editar' ? janela.bloco : undefined}
          sobrepoe={planner.sobrepoe}
          aoSalvar={(horario) =>
            janela.tipo === 'editar'
              ? planner.editar(janela.bloco.id, horario)
              : planner.criar(horario)
          }
          aoFechar={fechar}
        />
      )}
      {janela?.tipo === 'excluir' && (
        <Dialogo
          titulo="Excluir horário?"
          confirmar="Excluir"
          aoConfirmar={() => planner.excluir(janela.bloco.id)}
          aoFechar={fechar}
        >
          <p>{nomeDoBloco(janela.bloco)} será excluído. Não dá para desfazer.</p>
        </Dialogo>
      )}
    </>
  );
}
