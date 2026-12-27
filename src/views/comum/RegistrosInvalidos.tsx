import { useState } from 'react';
import botoes from './Botao.module.css';
import { Dialogo } from './Dialogo';
import estilos from './Lista.module.css';

interface Props {
  quantidade: number;
  aoApagar: () => Promise<void>;
}

/** Avisa que há registros corrompidos, fora da lista, e permite apagá-los. */
export function RegistrosInvalidos({ quantidade, aoApagar }: Props) {
  const [confirmando, definirConfirmando] = useState(false);
  if (quantidade === 0) return null;

  return (
    <div role="alert" className={estilos.alerta}>
      <p>
        {quantidade === 1
          ? '1 registro corrompido não pôde ser mostrado.'
          : `${String(quantidade)} registros corrompidos não puderam ser mostrados.`}
      </p>
      <button
        type="button"
        className={botoes.secundario}
        onClick={() => {
          definirConfirmando(true);
        }}
      >
        Apagar corrompidos
      </button>
      {confirmando && (
        <Dialogo
          titulo="Apagar registros corrompidos?"
          confirmar="Apagar"
          aoConfirmar={async () => {
            await aoApagar();
            return null;
          }}
          aoFechar={() => {
            definirConfirmando(false);
          }}
        >
          <p>
            {quantidade === 1
              ? '1 registro corrompido será apagado, junto com os itens ligados a ele.'
              : `${String(quantidade)} registros corrompidos serão apagados, junto com os itens ligados a eles.`}{' '}
            Não dá para desfazer.
          </p>
        </Dialogo>
      )}
    </div>
  );
}
