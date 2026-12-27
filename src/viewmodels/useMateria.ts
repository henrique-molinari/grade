import { useCallback } from 'react';
import { repositorioMaterias } from '@/repositories/materias';
import { useConsulta } from './useConsulta';

/** "materia" é undefined enquanto carrega e null quando não existe. */
export function useMateria(id: string) {
  const consulta = useCallback(async () => (await repositorioMaterias.obter(id)) ?? null, [id]);
  const { dados, erro } = useConsulta(consulta);
  return { materia: dados, erro };
}
