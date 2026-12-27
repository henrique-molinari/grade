import {
  type ReactNode,
  type SyntheticEvent,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import botoes from './Botao.module.css';
import estilos from './Dialogo.module.css';

interface Props {
  titulo: string;
  confirmar: string;
  /** Devolve a mensagem de erro, ou null para fechar. */
  aoConfirmar: () => Promise<string | null>;
  aoFechar: () => void;
  children: ReactNode;
}

/**
 * Formulário em janela modal. Só existe enquanto aberto: fechar descarta o que foi digitado.
 */
export function Dialogo({ titulo, confirmar, aoConfirmar, aoFechar, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const enviando = useRef(false);
  const alterado = useRef(false);
  const [erro, definirErro] = useState<string | null>(null);
  const idTitulo = useId();

  // No layout: fecha antes de sair da página, para o foco voltar a quem abriu.
  useLayoutEffect(() => {
    const dialogo = ref.current;
    dialogo?.showModal();
    // Outra aba pode pedir a atualização do aplicativo: não perder o que está digitado.
    const segurar = (evento: BeforeUnloadEvent) => {
      if (alterado.current) evento.preventDefault();
    };
    window.addEventListener('beforeunload', segurar);
    return () => {
      window.removeEventListener('beforeunload', segurar);
      dialogo?.close();
      // Se quem abriu a janela deixou de existir (item excluído), o foco vai para o conteúdo.
      setTimeout(() => {
        if (document.activeElement === document.body) {
          document.getElementById('conteudo')?.focus();
        }
      });
    };
  }, []);

  const enviar = async (evento: SyntheticEvent) => {
    evento.preventDefault();
    if (enviando.current) return;
    enviando.current = true;
    const mensagem = await aoConfirmar();
    enviando.current = false;
    if (mensagem === null) aoFechar();
    else definirErro(mensagem);
  };

  return (
    <dialog
      ref={ref}
      className={estilos.dialogo}
      aria-labelledby={idTitulo}
      onCancel={(evento) => {
        evento.preventDefault();
        aoFechar();
      }}
      // O navegador pode fechar sem "cancel" (segundo Esc seguido).
      onClose={(evento) => {
        if (!evento.currentTarget.open) aoFechar();
      }}
    >
      <form
        className={estilos.formulario}
        noValidate
        onInput={() => {
          alterado.current = true;
        }}
        onSubmit={(evento) => {
          void enviar(evento);
        }}
      >
        <h2 id={idTitulo}>{titulo}</h2>
        {children}
        {erro && (
          <p role="alert" className={estilos.erro}>
            {erro}
          </p>
        )}
        <div className={estilos.acoes}>
          <button type="button" className={botoes.secundario} onClick={aoFechar}>
            Cancelar
          </button>
          <button type="submit" className={botoes.principal}>
            {confirmar}
          </button>
        </div>
      </form>
    </dialog>
  );
}
