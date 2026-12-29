import { NavLink, Outlet, useParams } from 'react-router';
import { corDoTextoSobre } from '@/models/cores';
import type { Materia } from '@/models/materia';
import { useMateria } from '@/viewmodels/useMateria';
import { useTituloPagina } from '@/viewmodels/useTituloPagina';
import { Mensagem } from '@/views/comum/Mensagem';
import estilos from './MateriaView.module.css';
import { MateriaNaoEncontradaView } from './MateriaNaoEncontradaView';

/** Só entram aqui as abas que já funcionam. */
const ABAS = [
  { caminho: 'planner', rotulo: 'Planner' },
  { caminho: 'kanban', rotulo: 'Kanban' },
  { caminho: 'resumos', rotulo: 'Resumos' },
  { caminho: 'audios', rotulo: 'Áudios' },
  { caminho: 'exercicios', rotulo: 'Exercícios' },
];

export function MateriaView() {
  const { materiaId = '' } = useParams();
  const { materia, erro } = useMateria(materiaId);

  if (erro) {
    return (
      <Mensagem titulo="Não foi possível abrir a matéria.">
        <p>{erro}</p>
        <a href="/">Voltar para o início</a>
      </Mensagem>
    );
  }
  if (materia === null) return <MateriaNaoEncontradaView />;
  if (!materia) return <p>Carregando…</p>;
  return <Detalhe key={materia.id} materia={materia} />;
}

function Detalhe({ materia }: { materia: Materia }) {
  useTituloPagina(materia.nome);
  return (
    <>
      <h1
        className={estilos.titulo}
        style={{ background: materia.cor, color: corDoTextoSobre(materia.cor) }}
      >
        {materia.nome}
      </h1>
      <nav aria-label="Seções da matéria" className={estilos.abas}>
        {ABAS.map(({ caminho, rotulo }) => (
          <NavLink key={caminho} to={caminho} className={estilos.aba ?? ''}>
            {rotulo}
          </NavLink>
        ))}
      </nav>
      <Outlet context={materia} />
    </>
  );
}
