// Datas como texto AAAA-MM-DD no calendário local. As contas usam UTC só como calendário neutro,
// para fuso e horário de verão não mudarem o dia.

export const DIAS_SEMANA = [
  'Domingo',
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado',
] as const;

export function diaLocal(instante: Date): string {
  const doisDigitos = (numero: number) => String(numero).padStart(2, '0');
  return `${String(instante.getFullYear())}-${doisDigitos(instante.getMonth() + 1)}-${doisDigitos(instante.getDate())}`;
}

export function somarDias(dia: string, quantidade: number): string {
  const data = new Date(`${dia}T00:00:00Z`);
  data.setUTCDate(data.getUTCDate() + quantidade);
  return data.toISOString().slice(0, 10);
}

/** RN-010: os sete dias, de domingo a sábado, da semana que contém o dia dado. */
export function diasDaSemana(dia: string): string[] {
  const domingo = somarDias(dia, -new Date(`${dia}T00:00:00Z`).getUTCDay());
  return DIAS_SEMANA.map((_, posicao) => somarDias(domingo, posicao));
}

/** AAAA-MM-DD em DD/MM/AAAA. */
export function dataCurta(dia: string): string {
  return dia.split('-').reverse().join('/');
}
