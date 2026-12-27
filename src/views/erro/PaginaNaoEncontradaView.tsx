import { Link } from 'react-router';
import { useTituloPagina } from '@/viewmodels/useTituloPagina';
import { Mensagem } from '@/views/comum/Mensagem';

export function PaginaNaoEncontradaView() {
  useTituloPagina('Página não encontrada');
  return (
    <Mensagem titulo="Página não encontrada.">
      <p>O endereço não existe no Grade.</p>
      <Link to="/">Voltar para o início</Link>
    </Mensagem>
  );
}
