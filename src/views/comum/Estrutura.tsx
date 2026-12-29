import { Link, NavLink, Outlet, useLocation } from 'react-router';
import { useSessao } from '@/viewmodels/useSessao';
import { AcessoView } from '@/views/acesso/AcessoView';
import { RedefinirView } from '@/views/acesso/RedefinirView';
import { AvisoAtualizacao } from './AvisoAtualizacao';
import { BotaoTema } from './BotaoTema';
import estilos from './Estrutura.module.css';
import { Icone } from './Icone';
import { Logo } from './Logo';

export function Estrutura() {
  const { conta, sair } = useSessao();
  const { pathname, hash } = useLocation();

  // O link do e-mail vale com ou sem alguém conectado.
  if (pathname === '/redefinir') {
    return (
      <>
        <RedefinirView chave={hash.slice(1)} />
        <AvisoAtualizacao />
      </>
    );
  }

  // Sem conta, nenhuma rota é montada e nenhum dado é lido.
  if (!conta) {
    return (
      <>
        <AcessoView />
        <AvisoAtualizacao />
      </>
    );
  }

  return (
    <div className={estilos.pagina}>
      <a className={estilos.pular} href="#conteudo">
        Pular para o conteúdo
      </a>
      <header className={estilos.barra}>
        <div className={estilos.faixa}>
          <Link className={estilos.marca} to="/" aria-label="Grade, ir para o início">
            <Logo />
            <span>GRADE</span>
          </Link>
          <nav aria-label="Principal" className={estilos.navegacao}>
            <NavLink className={estilos.link ?? ''} to="/" end>
              <Icone nome="inicio" />
              Início
            </NavLink>
            <NavLink className={estilos.link ?? ''} to="/dados">
              <Icone nome="dados" />
              Dados
            </NavLink>
          </nav>
          <div className={estilos.acoes}>
            <BotaoTema />
            <span className={estilos.avatar} title={conta.email} aria-hidden="true">
              {conta.nome.charAt(0).toUpperCase()}
            </span>
            <button
              type="button"
              className={estilos.icone}
              aria-label="Sair da conta"
              title="Sair da conta"
              onClick={sair}
            >
              <Icone nome="sair" />
            </button>
          </div>
        </div>
      </header>
      <main id="conteudo" tabIndex={-1} className={estilos.conteudo}>
        <Outlet />
      </main>
      <AvisoAtualizacao />
    </div>
  );
}
