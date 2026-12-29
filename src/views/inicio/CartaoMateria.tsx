import { Link } from 'react-router';
import { corDoTextoSobre } from '@/models/cores';
import type { Materia } from '@/models/materia';
import botoes from '@/views/comum/Botao.module.css';
import estilos from './Inicio.module.css';

interface Props {
  materia: Materia;
  aoEditar: () => void;
  aoExcluir: () => void;
}

export function CartaoMateria({ materia, aoEditar, aoExcluir }: Props) {
  return (
    <li className={estilos.cartao}>
      <Link
        className={estilos.abrir}
        to={`/materias/${materia.id}`}
        style={{ background: materia.cor, color: corDoTextoSobre(materia.cor) }}
      >
        <h2>{materia.nome}</h2>
      </Link>
      <div className={estilos.acoes}>
        <button
          type="button"
          className={botoes.secundario}
          aria-label={`Editar ${materia.nome}`}
          onClick={aoEditar}
        >
          Editar
        </button>
        <button
          type="button"
          className={botoes.secundario}
          aria-label={`Excluir ${materia.nome}`}
          onClick={aoExcluir}
        >
          Excluir
        </button>
      </div>
    </li>
  );
}
