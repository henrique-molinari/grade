import { useState } from 'react';
import { CORES_MATERIA } from '@/models/cores';
import type { Materia } from '@/models/materia';
import { LIMITES } from '@/models/validacao';
import type { DadosMateria } from '@/viewmodels/useMaterias';
import { Campo } from '@/views/comum/Campo';
import { Dialogo } from '@/views/comum/Dialogo';
import { SeletorCor } from './SeletorCor';

interface Props {
  /** Ausente para criar. */
  materia: Materia | undefined;
  aoSalvar: (dados: DadosMateria) => Promise<string | null>;
  aoFechar: () => void;
}

export function FormularioMateria({ materia, aoSalvar, aoFechar }: Props) {
  const [nome, definirNome] = useState(materia?.nome ?? '');
  const [cor, definirCor] = useState<Materia['cor']>(materia?.cor ?? CORES_MATERIA[0].hex);

  return (
    <Dialogo
      titulo={materia ? 'Editar matéria' : 'Nova matéria'}
      confirmar={materia ? 'Salvar' : 'Criar'}
      aoConfirmar={() => aoSalvar({ nome, cor })}
      aoFechar={aoFechar}
    >
      <Campo
        rotulo="Nome da matéria"
        value={nome}
        maxLength={LIMITES.nomeMateria}
        autoFocus
        onChange={(evento) => {
          definirNome(evento.target.value);
        }}
      />
      <SeletorCor valor={cor} aoMudar={definirCor} />
    </Dialogo>
  );
}
