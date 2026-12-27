import { Link, Outlet } from 'react-router';
import { AvisoAtualizacao } from './AvisoAtualizacao';
import estilos from './Estrutura.module.css';
import { Logo } from './Logo';

export function Estrutura() {
  return (
    <div className={estilos.pagina}>
      <a className={estilos.pular} href="#conteudo">
        Pular para o conteúdo
      </a>
      <header className={estilos.cabecalho}>
        <div className={estilos.faixa}>
          <Link className={estilos.marca} to="/" aria-label="Grade, ir para o início">
            <Logo />
            <span>GRADE</span>
          </Link>
        </div>
      </header>
      <main id="conteudo" tabIndex={-1} className={estilos.conteudo}>
        <Outlet />
      </main>
      <AvisoAtualizacao />
    </div>
  );
}
