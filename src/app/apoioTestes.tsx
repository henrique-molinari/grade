import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { expect } from 'vitest';
import { rotas } from './rotas';

export function abrirAba(materiaId: string, aba: string) {
  const roteador = createMemoryRouter(rotas, { initialEntries: [`/materias/${materiaId}/${aba}`] });
  return { ...render(<RouterProvider router={roteador} />), roteador };
}

/** A aba é carregada sob demanda, por isso a espera maior. */
export const clicar = async (nome: string) => {
  await userEvent.click(await screen.findByRole('button', { name: nome }, { timeout: 5000 }));
};

export const semDialogo = () =>
  waitFor(() => {
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
