import { useTema } from '@/viewmodels/useTema';
import estilos from './Estrutura.module.css';
import { Icone } from './Icone';

export function BotaoTema() {
  const { tema, alternar } = useTema();
  const rotulo = tema === 'escuro' ? 'Usar tema claro' : 'Usar tema escuro';
  return (
    <button
      type="button"
      className={estilos.icone}
      aria-label={rotulo}
      title={rotulo}
      onClick={alternar}
    >
      <Icone nome={tema === 'escuro' ? 'sol' : 'lua'} />
    </button>
  );
}
