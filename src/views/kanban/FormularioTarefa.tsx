import { useState } from 'react';
import type { Tarefa } from '@/models/tarefa';
import { LIMITES } from '@/models/validacao';
import type { DadosTarefa } from '@/viewmodels/useKanban';
import { Campo } from '@/views/comum/Campo';
import { Dialogo } from '@/views/comum/Dialogo';

interface Props {
  /** Ausente para criar. */
  tarefa: Tarefa | undefined;
  aoSalvar: (dados: DadosTarefa) => Promise<string | null>;
  aoFechar: () => void;
}

export function FormularioTarefa({ tarefa, aoSalvar, aoFechar }: Props) {
  const [titulo, definirTitulo] = useState(tarefa?.titulo ?? '');
  const [prazo, definirPrazo] = useState(tarefa?.prazo ?? '');

  return (
    <Dialogo
      titulo={tarefa ? 'Editar tarefa' : 'Nova tarefa'}
      confirmar={tarefa ? 'Salvar' : 'Adicionar'}
      aoConfirmar={() => aoSalvar({ titulo, prazo: prazo || null })}
      aoFechar={aoFechar}
    >
      <Campo
        rotulo="Título"
        placeholder="Ex.: Derivadas parciais"
        value={titulo}
        maxLength={LIMITES.tituloTarefa}
        autoFocus
        onChange={(evento) => {
          definirTitulo(evento.target.value);
        }}
      />
      <Campo
        rotulo="Prazo (opcional)"
        type="date"
        value={prazo}
        max="9999-12-31"
        onChange={(evento) => {
          definirPrazo(evento.target.value);
        }}
      />
    </Dialogo>
  );
}
