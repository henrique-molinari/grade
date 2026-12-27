import { Navigate, type RouteObject } from 'react-router';
import { Estrutura } from '@/views/comum/Estrutura';
import { ErroInesperadoView } from '@/views/erro/ErroInesperadoView';
import { PaginaNaoEncontradaView } from '@/views/erro/PaginaNaoEncontradaView';
import { InicioView } from '@/views/inicio/InicioView';
import { KanbanView } from '@/views/kanban/KanbanView';
import { MateriaView } from '@/views/materia/MateriaView';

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
          { path: 'kanban', element: <KanbanView /> },
        ],
      },
      { path: '*', element: <PaginaNaoEncontradaView /> },
    ],
  },
];
