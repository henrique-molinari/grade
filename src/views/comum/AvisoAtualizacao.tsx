import { useAtualizacaoApp } from '@/viewmodels/useAtualizacaoApp';
import estilos from './AvisoAtualizacao.module.css';

export function AvisoAtualizacao() {
  const { haVersaoNova, atualizar, adiar } = useAtualizacaoApp();

  return (
    <div role="status">
      {haVersaoNova && (
        <div className={estilos.aviso}>
          <p>Há uma versão nova do Grade.</p>
          <div className={estilos.acoes}>
            <button type="button" className={estilos.secundario} onClick={adiar}>
              Depois
            </button>
            <button type="button" className={estilos.principal} onClick={atualizar}>
              Atualizar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
