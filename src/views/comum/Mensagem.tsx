import type { ReactNode } from 'react';
import estilos from './Mensagem.module.css';

interface Props {
  titulo: string;
  children?: ReactNode;
}

/** Mensagem que ocupa a página: estado vazio, não encontrado ou erro. */
export function Mensagem({ titulo, children }: Props) {
  return (
    <section className={estilos.mensagem}>
      <h1>{titulo}</h1>
      {children}
    </section>
  );
}
