import { useTituloPagina } from '@/viewmodels/useTituloPagina';
import { Mensagem } from '@/views/comum/Mensagem';

export function InicioView() {
  useTituloPagina();
  return <Mensagem titulo="Nenhuma matéria cadastrada." />;
}
