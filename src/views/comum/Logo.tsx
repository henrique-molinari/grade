import estilos from './Logo.module.css';

/** Decorativo: o nome "GRADE" ao lado já identifica a marca. */
export function Logo() {
  return (
    <img
      className={estilos.logo}
      src="/icones/logo-preto.png"
      alt=""
      width={32}
      height={32}
      data-testid="logo"
    />
  );
}
