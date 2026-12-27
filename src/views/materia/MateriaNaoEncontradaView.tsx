import { Link } from 'react-router';
import { useTituloPagina } from '@/viewmodels/useTituloPagina';
import { Mensagem } from '@/views/comum/Mensagem';

export function MateriaNaoEncontradaView() {
  useTituloPagina('Matéria não encontrada');
  return (
    <Mensagem titulo="Matéria não encontrada.">
      <p>Ela pode ter sido excluída ou estar em outro dispositivo.</p>
      <Link to="/">Voltar para o início</Link>
    </Mensagem>
  );
}
