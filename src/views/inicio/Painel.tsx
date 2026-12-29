import { Link } from 'react-router';
import type { Materia } from '@/models/materia';
import { dataCurta } from '@/models/semana';
import { usePainel } from '@/viewmodels/usePainel';
import { useSessao } from '@/viewmodels/useSessao';
import estilos from './Painel.module.css';

export function Painel({ materias }: { materias: Materia[] }) {
  const { conta } = useSessao();
  const painel = usePainel(materias);
  if (!painel) return null;

  const numeros = [
    ['Matérias', materias.length],
    ['Tarefas pendentes', painel.pendentes],
    ['Atrasadas', painel.atrasadas],
    ['Questões', painel.questoes],
  ] as const;

  return (
    <div className={estilos.painel}>
      <p className={estilos.ola}>Olá, {conta?.nome.split(' ')[0]}!</p>
      <dl className={estilos.numeros}>
        {numeros.map(([rotulo, valor]) => (
          <div key={rotulo}>
            <dt>{rotulo}</dt>
            <dd>{valor}</dd>
          </div>
        ))}
      </dl>
      <div className={estilos.colunas}>
        <section aria-labelledby="hoje">
          <h2 id="hoje">Hoje na grade</h2>
          {painel.hoje.length === 0 ? (
            <p>Nenhum horário de estudo hoje.</p>
          ) : (
            <ul>
              {painel.hoje.map((bloco) => (
                <li key={bloco.id} style={{ borderLeftColor: bloco.materia.cor }}>
                  <Link to={`/materias/${bloco.materiaId}/planner`}>
                    <strong>
                      {bloco.inicio} às {bloco.fim}
                    </strong>
                    <span>{bloco.materia.nome}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section aria-labelledby="prazos">
          <h2 id="prazos">Próximos prazos</h2>
          {painel.prazos.length === 0 ? (
            <p>Nada vencendo nos próximos 7 dias.</p>
          ) : (
            <ul>
              {painel.prazos.map((tarefa) => (
                <li key={tarefa.id} style={{ borderLeftColor: tarefa.materia.cor }}>
                  <Link to={`/materias/${tarefa.materiaId}/kanban`}>
                    <strong>{tarefa.titulo}</strong>
                    <span>
                      {tarefa.materia.nome} · {tarefa.atrasada ? 'atrasada, ' : ''}
                      {dataCurta(tarefa.prazo)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
