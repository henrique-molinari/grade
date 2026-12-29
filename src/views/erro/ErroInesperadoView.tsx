import { useTituloPagina } from '@/viewmodels/useTituloPagina';
import { Mensagem } from '@/views/comum/Mensagem';

/** Link comum, e não de rota: recarrega a aplicação e descarta o estado com erro. */
export function ErroInesperadoView() {
  useTituloPagina('Erro inesperado');
  return (
    <main>
      <Mensagem titulo="Algo deu errado.">
        <p>Recarregue o Grade para continuar.</p>
        <a href="/">Recarregar</a>
      </Mensagem>
    </main>
  );
}
