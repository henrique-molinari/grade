import { type SyntheticEvent, useState } from 'react';
import { SENHA_MINIMA } from '@/models/conta';
import { useAcesso, useSessao } from '@/viewmodels/useSessao';
import { useTituloPagina } from '@/viewmodels/useTituloPagina';
import botoes from '@/views/comum/Botao.module.css';
import { Campo } from '@/views/comum/Campo';
import estilos from './Acesso.module.css';

export function RedefinirView({ chave }: { chave: string }) {
  useTituloPagina('Nova senha');
  const { erro, ocupado, redefinir } = useAcesso();
  const { irAoInicio } = useSessao();
  const [senha, definirSenha] = useState('');
  const [repetida, definirRepetida] = useState('');
  const [diferentes, definirDiferentes] = useState(false);
  const [trocada, definirTrocada] = useState(false);

  const enviar = (evento: SyntheticEvent) => {
    evento.preventDefault();
    definirDiferentes(senha !== repetida);
    if (senha === repetida) void redefinir(chave, senha).then(definirTrocada);
  };

  return (
    <main className={estilos.pagina}>
      <div className={estilos.cartao}>
        <h1>Nova senha</h1>
        {trocada ? (
          <>
            <p role="status">Senha trocada. Entre com a nova senha.</p>
            <button type="button" className={botoes.principal} onClick={irAoInicio}>
              Ir para o login
            </button>
          </>
        ) : (
          <form className={estilos.formulario} noValidate onSubmit={enviar}>
            <Campo
              rotulo="Nova senha"
              type="password"
              autoComplete="new-password"
              value={senha}
              onChange={(e) => {
                definirSenha(e.target.value);
              }}
            />
            <Campo
              rotulo="Repita a nova senha"
              type="password"
              autoComplete="new-password"
              value={repetida}
              onChange={(e) => {
                definirRepetida(e.target.value);
              }}
            />
            <p className={estilos.apoio}>Pelo menos {SENHA_MINIMA} caracteres.</p>
            {(erro ?? diferentes) && (
              <p role="alert" className={estilos.erro}>
                {diferentes ? 'As senhas não são iguais.' : erro}
              </p>
            )}
            <button type="submit" className={botoes.principal} disabled={ocupado}>
              {ocupado ? 'Aguarde…' : 'Salvar nova senha'}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
