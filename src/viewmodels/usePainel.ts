import { useCallback } from 'react';
import type { Materia } from '@/models/materia';
import { concluida, quadroDe } from '@/models/quadro';
import { diaLocal, somarDias } from '@/models/semana';
import { repositorioPainel } from '@/repositories/painel';
import { useConsulta } from './useConsulta';

/** Resumo do início: o que vence nos próximos 7 dias (ou venceu) e o que há hoje na grade. */
export function usePainel(materias: Materia[]) {
  const consulta = useCallback(() => repositorioPainel.ler(), []);
  const { dados } = useConsulta(consulta);
  if (!dados) return undefined;

  const agora = new Date();
  const hoje = diaLocal(agora);
  const limite = somarDias(hoje, 7);
  const porId = new Map(materias.map((materia) => [materia.id, materia]));
  const comMateria = <T extends { materiaId: string }>(item: T) => {
    const materia = porId.get(item.materiaId);
    return materia ? [{ ...item, materia }] : [];
  };
  const pendentes = dados.tarefas
    .flatMap(comMateria)
    .filter((t) => !concluida(quadroDe(t.materia), t.status));
  const pendentesPorMateria = new Map<string, number>();
  for (const { materiaId } of pendentes) {
    pendentesPorMateria.set(materiaId, (pendentesPorMateria.get(materiaId) ?? 0) + 1);
  }

  return {
    pendentes: pendentes.length,
    atrasadas: pendentes.filter((t) => t.prazo !== null && t.prazo < hoje).length,
    questoes: dados.questoes,
    pendentesPorMateria,
    prazos: pendentes
      .flatMap((t) => (t.prazo !== null && t.prazo <= limite ? [{ ...t, prazo: t.prazo }] : []))
      .sort((a, b) => a.prazo.localeCompare(b.prazo))
      .slice(0, 5)
      .map((t) => ({ ...t, atrasada: t.prazo < hoje })),
    hoje: dados.blocos
      .filter((bloco) => bloco.diaSemana === agora.getDay())
      .flatMap(comMateria)
      .sort((a, b) => a.inicio.localeCompare(b.inicio)),
  };
}
