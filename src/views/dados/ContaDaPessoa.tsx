import { useState } from 'react';
import { CONTA_TESTE } from '@/models/conta';
import { useAcesso, useSessao } from '@/viewmodels/useSessao';
import botoes from '@/views/comum/Botao.module.css';
import estilos from './Dados.module.css';

export function ContaDaPessoa() {
  const { conta } = useSessao();
  const { erro, ocupado, pedirTroca } = useAcesso();
  const [enviado, definirEnviado] = useState(false);
  if (!conta) return null;

  return (
    <section className={estilos.secao} aria-labelledby="conta">
      <h2 id="conta">Conta</h2>
      <p>
        {conta.nome} · {conta.email}
      </p>
      {conta.email !== CONTA_TESTE.email && (
        <button
          type="button"
          className={botoes.secundario}
          disabled={ocupado}
          onClick={() => {
            void pedirTroca(conta.email).then(definirEnviado);
          }}
        >
          Receber e-mail para trocar a senha
        </button>
      )}
      {erro && <p role="alert">{erro}</p>}
      {enviado && <p role="status">Enviamos o link para o seu e-mail. Confira também o spam.</p>}
    </section>
  );
}
