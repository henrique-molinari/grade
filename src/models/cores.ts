/** Cores das matérias, na ordem do seletor. A primeira é a padrão. */
export const CORES_MATERIA = [
  { nome: 'Vermelho', hex: '#F44336' },
  { nome: 'Rosa', hex: '#E91E63' },
  { nome: 'Roxo', hex: '#9C27B0' },
  { nome: 'Roxo profundo', hex: '#673AB7' },
  { nome: 'Índigo', hex: '#3F51B5' },
  { nome: 'Azul', hex: '#2196F3' },
  { nome: 'Azul claro', hex: '#03A9F4' },
  { nome: 'Ciano', hex: '#00BCD4' },
  { nome: 'Verde-azulado', hex: '#009688' },
  { nome: 'Verde', hex: '#4CAF50' },
] as const;

function luminancia(hex: string): number {
  const canal = (inicio: number) => {
    const valor = parseInt(hex.slice(inicio, inicio + 2), 16) / 255;
    return valor <= 0.04045 ? valor / 12.92 : ((valor + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * canal(1) + 0.7152 * canal(3) + 0.0722 * canal(5);
}

/** Razão de contraste WCAG entre duas cores no formato #RRGGBB. */
export function contraste(a: string, b: string): number {
  const la = luminancia(a);
  const lb = luminancia(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** Preto ou branco, o que for mais legível sobre a cor dada. */
export function corDoTextoSobre(fundo: string): '#000000' | '#FFFFFF' {
  return contraste(fundo, '#000000') >= contraste(fundo, '#FFFFFF') ? '#000000' : '#FFFFFF';
}
