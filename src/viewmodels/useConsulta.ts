import { useCallback, useEffect, useRef, useState } from 'react';
import { ErroPersistencia } from '@/repositories/erros';

export function mensagemDeErro(erro: unknown): string {
  return erro instanceof ErroPersistencia ? erro.message : 'Não foi possível concluir a operação.';
}

type Resultado<T> = { consulta: () => Promise<T> } & ({ dados: T } | { erro: string });

/**
 * Lê do repositório ao montar e depois de cada gravação. "consulta" precisa ser estável
 * (useCallback); enquanto o resultado dela não chega, "dados" e "erro" ficam vazios.
 */
export function useConsulta<T>(consulta: () => Promise<T>) {
  const [resultado, definirResultado] = useState<Resultado<T>>();
  const [falha, definirFalha] = useState<string>();
  const ultimoPedido = useRef(0);

  const recarregar = useCallback(async () => {
    const pedido = ++ultimoPedido.current;
    let novo: Resultado<T>;
    try {
      novo = { consulta, dados: await consulta() };
    } catch (erro) {
      novo = { consulta, erro: mensagemDeErro(erro) };
    }
    // Uma leitura mais antiga que termine depois não sobrescreve a mais nova.
    if (pedido === ultimoPedido.current) definirResultado(novo);
  }, [consulta]);

  useEffect(() => {
    void recarregar();
  }, [recarregar]);

  /** Grava e relê. Devolve a mensagem de erro, ou null se deu certo. */
  const gravar = useCallback(
    async (acao: () => Promise<unknown>): Promise<string | null> => {
      definirFalha(undefined);
      let mensagem: string | null = null;
      try {
        await acao();
      } catch (erro) {
        mensagem = mensagemDeErro(erro);
      }
      await recarregar();
      return mensagem;
    },
    [recarregar],
  );

  /** Para ações sem formulário: o erro fica em "falha". */
  const agir = useCallback(
    async (acao: () => Promise<unknown>): Promise<void> => {
      const mensagem = await gravar(acao);
      if (mensagem) definirFalha(mensagem);
    },
    [gravar],
  );

  const atual = resultado?.consulta === consulta ? resultado : undefined;
  return {
    dados: atual && 'dados' in atual ? atual.dados : undefined,
    erro: atual && 'erro' in atual ? atual.erro : undefined,
    falha,
    gravar,
    agir,
    recarregar,
  };
}
