import { CORES_MATERIA, corDoTextoSobre } from '@/models/cores';
import type { Materia } from '@/models/materia';
import estilos from './SeletorCor.module.css';

interface Props {
  valor: Materia['cor'];
  aoMudar: (cor: Materia['cor']) => void;
}

export function SeletorCor({ valor, aoMudar }: Props) {
  return (
    <fieldset className={estilos.grupo}>
      <legend>Cor: {CORES_MATERIA.find((cor) => cor.hex === valor)?.nome}</legend>
      <div className={estilos.opcoes}>
        {CORES_MATERIA.map(({ nome, hex }) => (
          <label key={hex} className={estilos.opcao} title={nome}>
            <input
              type="radio"
              name="cor"
              value={hex}
              aria-label={nome}
              checked={hex === valor}
              onChange={() => {
                aoMudar(hex);
              }}
            />
            <span style={{ background: hex, color: corDoTextoSobre(hex) }} aria-hidden="true">
              {hex === valor && '✓'}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
