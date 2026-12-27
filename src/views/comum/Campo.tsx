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

export function AreaTexto({ rotulo, ...area }: ComponentProps<'textarea'> & { rotulo: string }) {
  const id = useId();
  return (
    <div className={estilos.campo}>
      <label htmlFor={id}>{rotulo}</label>
      <textarea id={id} {...area} />
    </div>
  );
}

export function Selecao({ rotulo, ...selecao }: ComponentProps<'select'> & { rotulo: string }) {
  const id = useId();
  return (
    <div className={estilos.campo}>
      <label htmlFor={id}>{rotulo}</label>
      <select id={id} {...selecao} />
    </div>
  );
}
