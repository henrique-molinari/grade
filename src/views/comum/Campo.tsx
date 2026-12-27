import { type ComponentProps, useId } from 'react';
import estilos from './Campo.module.css';

type Props = ComponentProps<'input'> & { rotulo: string };

export function Campo({ rotulo, ...entrada }: Props) {
  const id = useId();
  return (
    <div className={estilos.campo}>
      <label htmlFor={id}>{rotulo}</label>
      <input id={id} autoComplete="off" {...entrada} />
    </div>
  );
}
