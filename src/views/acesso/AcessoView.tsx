import { type SyntheticEvent, useState } from 'react';
import { SENHA_MINIMA } from '@/models/conta';
import { useAcesso } from '@/viewmodels/useSessao';
import { useTituloPagina } from '@/viewmodels/useTituloPagina';
import botoes from '@/views/comum/Botao.module.css';
import { BotaoTema } from '@/views/comum/BotaoTema';
import { Campo } from '@/views/comum/Campo';
import { Logo } from '@/views/comum/Logo';
import estilos from './Acesso.module.css';

export function AcessoView() {
  const { erro, ocupado, limparErro, entrar, cadastrar, contaDeTeste, pedirTroca } = useAcesso();
  const [aviso, definirAviso] = useState('');
  const [criando, definirCriando] = useState(false);
  const [nome, definirNome] = useState('');
  const [email, definirEmail] = useState('');
  const [senha, definirSenha] = useState('');
  const [repetida, definirRepetida] = useState('');
  const [diferentes, definirDiferentes] = useState(false);
  useTituloPagina(criando ? 'Criar conta' : 'Entrar');

  const enviar = (evento: SyntheticEvent) => {
    evento.preventDefault();
    definirDiferentes(criando && senha !== repetida);
    if (!criando) void entrar(email, senha);
    else if (senha === repetida) void cadastrar({ nome, email, senha });
  };

  return (
    <main className={estilos.pagina}>
      <div className={estilos.tema}>
        <BotaoTema />
      </div>
      <div className={estilos.cartao}>
        <div className={estilos.marca}>
          <Logo />
          <span>GRADE</span>
        </div>
        <h1>{criando ? 'Criar conta' : 'Entrar'}</h1>
        <p className={estilos.apoio}>Matérias, tarefas e materiais de estudo em um só lugar.</p>
        <form className={estilos.formulario} noValidate onSubmit={enviar}>
          {criando && (
            <Campo
              rotulo="Nome"
              autoComplete="name"
              value={nome}
              onChange={(e) => {
                definirNome(e.target.value);
              }}
            />
          )}
          <Campo
            rotulo="E-mail"
            type="email"
            autoComplete="username"
            value={email}
            onChange={(e) => {
              definirEmail(e.target.value);
            }}
          />
          <Campo
            rotulo="Senha"
            type="password"
            autoComplete={criando ? 'new-password' : 'current-password'}
            value={senha}
            onChange={(e) => {
              definirSenha(e.target.value);
            }}
          />
          {criando && (
            <Campo
              rotulo="Repita a senha"
              type="password"
              autoComplete="new-password"
              value={repetida}
              onChange={(e) => {
                definirRepetida(e.target.value);
              }}
            />
          )}
          {criando && <p className={estilos.apoio}>Pelo menos {SENHA_MINIMA} caracteres.</p>}
          {(erro ?? diferentes) && (
            <p role="alert" className={estilos.erro}>
              {diferentes ? 'As senhas não são iguais.' : erro}
            </p>
          )}
          {aviso && <p role="status">{aviso}</p>}
          <button type="submit" className={botoes.principal} disabled={ocupado}>
            {ocupado ? 'Aguarde…' : criando ? 'Criar conta' : 'Entrar'}
          </button>
          {!criando && (
            <button
              type="button"
              className={botoes.secundario}
              disabled={ocupado}
              onClick={() => {
                void contaDeTeste().then((teste) => {
                  if (!teste) return;
                  definirEmail(teste.email);
                  definirSenha(teste.senha);
                });
              }}
            >
              Login teste
            </button>
          )}
        </form>
        {!criando && (
          <button
            type="button"
            className={estilos.alternar}
            disabled={ocupado}
            onClick={() => {
              definirAviso('');
              void pedirTroca(email).then((aceito) => {
                if (aceito) {
                  definirAviso(
                    'Se houver uma conta com este e-mail, o link para trocar a senha foi enviado. Confira também o spam.',
                  );
                }
              });
            }}
          >
            Esqueci a senha
          </button>
        )}
        <button
          type="button"
          className={estilos.alternar}
          onClick={() => {
            definirAviso('');
            definirCriando(!criando);
            definirDiferentes(false);
            limparErro();
          }}
        >
          {criando ? 'Já tenho conta' : 'Criar uma conta'}
        </button>
        <p className={estilos.nota}>Suas matérias e materiais ficam neste aparelho.</p>
      </div>
    </main>
  );
}
