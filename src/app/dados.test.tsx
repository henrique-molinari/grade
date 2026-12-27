import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LIMITES } from '@/models/validacao';
import { banco } from '@/repositories/banco';
import { repositorioMaterias } from '@/repositories/materias';
import { semDialogo } from './apoioTestes';
import { rotas } from './rotas';

vi.mock('virtual:pwa-register/react', () => ({
  useRegisterSW: () => ({ needRefresh: [false, vi.fn()], updateServiceWorker: vi.fn() }),
}));

const abrir = () =>
  render(<RouterProvider router={createMemoryRouter(rotas, { initialEntries: ['/dados'] })} />);

const escolher = async (conteudo: string) => {
  await userEvent.upload(
    await screen.findByLabelText('Arquivo da cópia'),
    new File([conteudo], 'copia.json', { type: 'application/json' }),
  );
};

const id = '11111111-1111-4111-8111-111111111111';
const copia = JSON.stringify({
  formato: 'grade',
  versao: 1,
  exportadoEm: '2026-12-27T12:00:00.000Z',
  materias: [{ id, nome: 'Do arquivo', cor: '#3F51B5' }],
  tarefas: [],
  resumos: [],
  blocos: [],
  questoes: [],
  tentativas: [],
  audios: [],
});

const nomes = async () => (await repositorioMaterias.listar()).itens.map((m) => m.nome);

beforeEach(async () => {
  await Promise.all(banco.tables.map((tabela) => tabela.clear()));
});

describe('seus dados', () => {
  it('só grava depois da confirmação', async () => {
    abrir();
    await escolher(copia);
    const dialogo = await screen.findByRole('dialog', { name: 'Importar esta cópia?' });
    expect(dialogo).toHaveTextContent('Matérias: 1');
    await userEvent.click(within(dialogo).getByRole('button', { name: 'Cancelar' }));
    expect(await nomes()).toEqual([]);

    await escolher(copia);
    await userEvent.click(await screen.findByRole('button', { name: 'Importar' }));
    await semDialogo();
    expect(await nomes()).toEqual(['Do arquivo']);
  });

  it('avisa sobre o que já existe e só substitui se marcado', async () => {
    await banco.materias.add({ id, nome: 'Daqui', cor: '#3F51B5' });
    abrir();
    await escolher(copia);
    expect(await screen.findByRole('dialog')).toHaveTextContent('já existem neste navegador: 1');
    await userEvent.click(screen.getByRole('button', { name: 'Importar' }));
    await semDialogo();
    expect(await nomes()).toEqual(['Daqui']);

    await escolher(copia);
    await userEvent.click(await screen.findByRole('checkbox'));
    await userEvent.click(screen.getByRole('button', { name: 'Importar' }));
    await semDialogo();
    expect(await nomes()).toEqual(['Do arquivo']);
  });

  it('avisa, sem gerar arquivo, quando a cópia não poderia ser importada', async () => {
    const limites = LIMITES as { bytesCopia: number };
    const original = limites.bytesCopia;
    limites.bytesCopia = 0;
    const criarEndereco = vi.fn(() => 'blob:copia');
    URL.createObjectURL = criarEndereco;
    try {
      abrir();
      await userEvent.click(await screen.findByRole('button', { name: 'Exportar todos os dados' }));
      expect(await screen.findByRole('alert')).toHaveTextContent('A cópia não foi gerada');
      expect(screen.queryByText('Cópia gerada.')).not.toBeInTheDocument();
      expect(criarEndereco).not.toHaveBeenCalled();
    } finally {
      limites.bytesCopia = original;
    }
  });

  it('recusa arquivo inválido com mensagem', async () => {
    abrir();
    await escolher('{"formato":"outro"}');
    expect(await screen.findByRole('alert')).toHaveTextContent('Arquivo recusado');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
