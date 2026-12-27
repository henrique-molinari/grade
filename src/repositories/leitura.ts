import type { z } from '@/models/validacao';

/** Itens válidos e quantos registros foram deixados de fora por estarem corrompidos. */
export interface Lista<T> {
  itens: T[];
  invalidos: number;
}

/** Valida cada registro lido: um inválido sai da lista, mas continua no banco e é contado. */
export function validarLista<T>(
  registros: unknown[],
  esquema: z.ZodType<T>,
  comparar: (a: T, b: T) => number,
): Lista<T> {
  const itens = registros.flatMap((registro) => {
    const resultado = esquema.safeParse(registro);
    return resultado.success ? [resultado.data] : [];
  });
  return { itens: itens.sort(comparar), invalidos: registros.length - itens.length };
}

const ordemAlfabetica = new Intl.Collator('pt-BR', { numeric: true });

export function compararTexto(a: string, b: string): number {
  return ordemAlfabetica.compare(a, b);
}
