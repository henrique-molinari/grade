import { useEffect, useState } from 'react';
import { CONTA_TESTE, type NovaConta } from '@/models/conta';
import { repositorioContas } from '@/repositories/contas';
import { contaAtual, observarSessao, pagina } from '@/repositories/sessao';
import { mensagemDeErro } from './useConsulta';

export function useSessao() {
  const [conta] = useState(contaAtual);

  useEffect(() => observarSessao(pagina.recarregar), []);

  const temConta = conta !== null;
  useEffect(() => {
    if (!temConta) return;
    void repositorioContas.sessaoValida().then((valida) => {
      if (!valida) pagina.irAoInicio();
    });
  }, [temConta]);

  return {
    conta: conta && { nome: conta.nome, email: conta.email },
    sair: () => {
      void repositorioContas.sair().then(pagina.irAoInicio);
    },
    irAoInicio: pagina.irAoInicio,
  };
}

export function useAcesso() {
  const [erro, definirErro] = useState<string>();
  const [ocupado, definirOcupado] = useState(false);

  const tentar = async (acao: () => Promise<void>): Promise<boolean> => {
    definirErro(undefined);
    definirOcupado(true);
    try {
      await acao();
      return true;
    } catch (falha) {
      definirErro(mensagemDeErro(falha));
      return false;
    } finally {
      definirOcupado(false);
    }
  };

  return {
    erro,
    ocupado,
    limparErro: () => {
      definirErro(undefined);
    },
    entrar: async (email: string, senha: string) => {
      if (await tentar(() => repositorioContas.entrar(email, senha))) pagina.recarregar();
    },
    cadastrar: async (dados: NovaConta) => {
      if (await tentar(() => repositorioContas.cadastrar(dados))) pagina.recarregar();
    },
    /** Devolve as credenciais para preencher o formulário, ou null se não deu para preparar. */
    /** true quando o pedido foi aceito (o e-mail só sai se a conta existir). */
    pedirTroca: (email: string) => tentar(() => repositorioContas.pedirTrocaDeSenha(email)),
    redefinir: (chave: string, senha: string) =>
      tentar(() => repositorioContas.redefinirSenha(chave, senha)),
    contaDeTeste: async () =>
      (await tentar(repositorioContas.prepararContaDeTeste)) ? CONTA_TESTE : null,
  };
}
