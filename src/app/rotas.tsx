import { Navigate, type RouteObject } from 'react-router';
import { Estrutura } from '@/views/comum/Estrutura';
import { ErroInesperadoView } from '@/views/erro/ErroInesperadoView';
import { PaginaNaoEncontradaView } from '@/views/erro/PaginaNaoEncontradaView';
import { InicioView } from '@/views/inicio/InicioView';
import { MateriaNaoEncontradaView } from '@/views/materia/MateriaNaoEncontradaView';

export const ABAS_MATERIA = ['planner', 'kanban', 'resumos', 'exercicios'] as const;

export const rotas: RouteObject[] = [
  {
    path: '/',
    element: <Estrutura />,
    errorElement: <ErroInesperadoView />,
    children: [
      { index: true, element: <InicioView /> },
      {
        path: 'materias/:materiaId',
        children: [
          { index: true, element: <Navigate to="kanban" replace /> },
          // Ainda não há cadastro, então nenhum id existe. Cada módulo troca o elemento da sua aba.
          ...ABAS_MATERIA.map((path) => ({ path, element: <MateriaNaoEncontradaView /> })),
        ],
      },
      { path: '*', element: <PaginaNaoEncontradaView /> },
    ],
  },
];
