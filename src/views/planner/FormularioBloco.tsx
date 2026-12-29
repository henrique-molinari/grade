import { useState } from 'react';
import { type Bloco, type Horario, terminaDepois } from '@/models/bloco';
import { DIAS_SEMANA } from '@/models/semana';
import { Campo, Selecao } from '@/views/comum/Campo';
import { Dialogo } from '@/views/comum/Dialogo';

interface Props {
  /** Ausente para criar. */
  bloco: Bloco | undefined;
  sobrepoe: (horario: Horario, id?: string) => boolean;
  aoSalvar: (horario: Horario) => Promise<string | null>;
  aoFechar: () => void;
}

export function FormularioBloco({ bloco, sobrepoe, aoSalvar, aoFechar }: Props) {
  const [diaSemana, definirDia] = useState(bloco?.diaSemana ?? 1);
  const [inicio, definirInicio] = useState(bloco?.inicio ?? '');
  const [fim, definirFim] = useState(bloco?.fim ?? '');
  const horario = { diaSemana, inicio, fim };

  return (
    <Dialogo
      titulo={bloco ? 'Editar horário' : 'Novo horário'}
      confirmar={bloco ? 'Salvar' : 'Adicionar'}
      aoConfirmar={() => aoSalvar(horario)}
      aoFechar={aoFechar}
    >
      <Selecao
        rotulo="Dia"
        value={diaSemana}
        autoFocus
        onChange={(evento) => {
          definirDia(Number(evento.target.value));
        }}
      >
        {DIAS_SEMANA.map((nome, posicao) => (
          <option key={nome} value={posicao}>
            {nome}
          </option>
        ))}
      </Selecao>
      <Campo
        rotulo="Início"
        type="time"
        value={inicio}
        onChange={(evento) => {
          definirInicio(evento.target.value);
        }}
      />
      <Campo
        rotulo="Fim"
        type="time"
        value={fim}
        onChange={(evento) => {
          definirFim(evento.target.value);
        }}
      />
      {inicio && terminaDepois(horario) && sobrepoe(horario, bloco?.id) && (
        <p role="status">Este horário se sobrepõe a outro. Você ainda pode salvar.</p>
      )}
    </Dialogo>
  );
}
