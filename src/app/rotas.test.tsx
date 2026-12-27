import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ABAS_MATERIA, rotas } from './rotas';

const sw = vi.hoisted(() => ({ haVersaoNova: false, atualizar: vi.fn(), definir: vi.fn() }));

vi.mock('virtual:pwa-register/react', () => ({
  useRegisterSW: () => ({
    needRefresh: [sw.haVersaoNova, sw.definir],
    updateServiceWorker: sw.atualizar,
  }),
}));

function abrir(caminho: string) {
  const roteador = createMemoryRouter(rotas, { initialEntries: [caminho] });
  render(<RouterProvider router={roteador} />);
  return roteador;
}

beforeEach(() => {
  sw.haVersaoNova = false;
  sw.atualizar.mockReset();
  sw.definir.mockReset();
});

describe('rotas', () => {
  it('mostra a marca e o estado vazio no início', () => {
    abrir('/');
    expect(screen.getByRole('link', { name: /grade/i })).toHaveAttribute('href', '/');
    expect(screen.getByRole('heading')).toHaveTextContent('Nenhuma matéria cadastrada.');
    expect(document.title).toBe('Grade');
  });

  it('abre a matéria no kanban', () => {
    const roteador = abrir('/materias/abc');
    expect(roteador.state.location.pathname).toBe('/materias/abc/kanban');
  });

  it.each(ABAS_MATERIA)('avisa que a matéria não existe na aba %s', (aba) => {
    abrir(`/materias/abc/${aba}`);
    expect(screen.getByRole('heading')).toHaveTextContent('Matéria não encontrada.');
  });

  it.each(['/nada', '/materias', '/materias/abc/outra'])('mostra a página 404 em %s', (caminho) => {
    abrir(caminho);
    expect(screen.getByRole('heading')).toHaveTextContent('Página não encontrada.');
    expect(document.title).toBe('Página não encontrada | Grade');
  });

  it('volta da página 404 para o início', async () => {
    abrir('/nada');
    await userEvent.click(screen.getByRole('link', { name: 'Voltar para o início' }));
    expect(screen.getByRole('heading')).toHaveTextContent('Nenhuma matéria cadastrada.');
  });
});

describe('erro inesperado', () => {
  it('troca a tela quebrada por uma mensagem, sem expor o erro', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const Quebrada = () => {
      throw new Error('detalhe interno');
    };
    const roteador = createMemoryRouter([
      { ...rotas[0], index: false, children: [{ index: true, element: <Quebrada /> }] },
    ]);
    render(<RouterProvider router={roteador} />);

    expect(screen.getByRole('heading')).toHaveTextContent('Algo deu errado.');
    expect(screen.getByRole('link', { name: 'Recarregar' })).toHaveAttribute('href', '/');
    expect(document.body).not.toHaveTextContent('detalhe interno');
    expect(document.title).toBe('Erro inesperado | Grade');
  });
});

describe('aviso de versão nova', () => {
  it('fica oculto sem versão nova', () => {
    abrir('/');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('só atualiza quando a pessoa pede e pode ser adiado', async () => {
    sw.haVersaoNova = true;
    abrir('/');
    expect(sw.atualizar).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Depois' }));
    expect(sw.definir).toHaveBeenCalledWith(false);
    await userEvent.click(screen.getByRole('button', { name: 'Atualizar' }));
    expect(sw.atualizar).toHaveBeenCalledOnce();
  });
});
