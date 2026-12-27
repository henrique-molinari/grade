import estilos from './Logo.module.css';

/** Decorativo: o nome "GRADE" ao lado já identifica o link. */
export function Logo() {
  return (
    <picture>
      <source media="(prefers-color-scheme: dark)" srcSet="/icones/logo-branco.png" />
      <img
        className={estilos.logo}
        src="/icones/logo-preto.png"
        alt=""
        width={40}
        height={40}
        data-testid="logo"
      />
    </picture>
  );
}
