import type { ComponentType } from 'react';
import { Navigate, type RouteObject } from 'react-router';
import { Estrutura } from '@/views/comum/Estrutura';
import { ErroInesperadoView } from '@/views/erro/ErroInesperadoView';
import { PaginaNaoEncontradaView } from '@/views/erro/PaginaNaoEncontradaView';
import { InicioView } from '@/views/inicio/InicioView';
import { MateriaView } from '@/views/materia/MateriaView';

/** Cada aba é um pacote à parte, baixado ao abrir (e guardado para uso offline). */
const aba = (path: string, carregar: () => Promise<ComponentType>): RouteObject => ({
  path,
  lazy: async () => ({ Component: await carregar() }),
  HydrateFallback: () => <p>Carregando…</p>,
});

export const rotas: RouteObject[] = [
  {
    path: '/',
    element: <Estrutura />,
    errorElement: <ErroInesperadoView />,
    children: [
      { index: true, element: <InicioView /> },
      {
        path: 'materias/:materiaId',
        element: <MateriaView />,
        children: [
          { index: true, element: <Navigate to="kanban" replace /> },
          aba('planner', async () => (await import('@/views/planner/PlannerView')).PlannerView),
          aba('kanban', async () => (await import('@/views/kanban/KanbanView')).KanbanView),
          aba('resumos', async () => (await import('@/views/resumos/ResumosView')).ResumosView),
          aba('audios', async () => (await import('@/views/audios/AudiosView')).AudiosView),
          aba(
            'exercicios',
            async () => (await import('@/views/exercicios/ExerciciosView')).ExerciciosView,
          ),
        ],
      },
      aba('dados', async () => (await import('@/views/dados/DadosView')).DadosView),
      { path: '*', element: <PaginaNaoEncontradaView /> },
    ],
  },
];
