import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { banco } from '@/repositories/banco';
import { repositorioMaterias } from '@/repositories/materias';
import { repositorioTarefas } from '@/repositories/tarefas';
import { rotas } from './rotas';
import { contarCopias, gravarCopiaCrua } from '@/repositories/apoioTestesRascunhos';

vi.mock('virtual:pwa-register/react', () => ({
  useRegisterSW: () => ({ needRefresh: [false, vi.fn()], updateServiceWorker: vi.fn() }),
}));

function abrir(caminho = '/') {
  const roteador = createMemoryRouter(rotas, { initialEntries: [caminho] });
  return { roteador, ...render(<RouterProvider router={roteador} />) };
}

const clicar = async (nome: string) => {
  await userEvent.click(await screen.findByRole('button', { name: nome }));
};

const semDialogo = () =>
  waitFor(() => {
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

const nomes = async () => (await repositorioMaterias.listar()).itens.map((m) => m.nome);

beforeEach(async () => {
  await Promise.all(banco.tables.map((tabela) => tabela.clear()));
});

describe('matérias', () => {
  it('cria com nome aparado e cor escolhida pelo nome, e persiste ao remontar', async () => {
    const persist = vi.fn().mockResolvedValue(true);
    Object.defineProperty(navigator, 'storage', { configurable: true, value: { persist } });
    const tela = abrir();
    await clicar('Nova matéria');
    expect(screen.getAllByRole('radio')).toHaveLength(10);
    await userEvent.type(screen.getByLabelText('Nome da matéria'), '  Cálculo  ');
    await userEvent.click(screen.getByRole('radio', { name: 'Azul' }));
    await clicar('Criar');
    await semDialogo();
    expect(persist).toHaveBeenCalled();

    tela.unmount();
    abrir();
    expect(await screen.findByRole('link', { name: 'Cálculo' })).toBeInTheDocument();
    expect((await repositorioMaterias.listar()).itens[0]?.cor).toBe('#2196F3');
    Reflect.deleteProperty(navigator, 'storage');
  });

  it('recusa nome vazio e cancelar limpa o formulário', async () => {
    abrir();
    await clicar('Nova matéria');
    await userEvent.type(screen.getByLabelText('Nome da matéria'), '   ');
    await clicar('Criar');
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Nome da matéria: preencha este campo.',
    );
    await userEvent.type(screen.getByLabelText('Nome da matéria'), 'Rascunho');
    await userEvent.click(screen.getByRole('radio', { name: 'Verde' }));
    await clicar('Cancelar');
    await clicar('Nova matéria');
    expect(screen.getByLabelText('Nome da matéria')).toHaveValue('');
    expect(screen.getByRole('radio', { name: 'Vermelho' })).toBeChecked();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(await nomes()).toEqual([]);
  });

  it('edita nome e cor', async () => {
    await repositorioMaterias.criar({ nome: 'Calculo', cor: '#F44336' });
    abrir();
    await clicar('Editar Calculo');
    const campo = screen.getByLabelText('Nome da matéria');
    await userEvent.clear(campo);
    await userEvent.type(campo, 'Cálculo I');
    await userEvent.click(screen.getByRole('radio', { name: 'Ciano' }));
    await clicar('Salvar');
    expect(await screen.findByRole('link', { name: 'Cálculo I' })).toBeInTheDocument();
    expect((await repositorioMaterias.listar()).itens).toMatchObject([{ cor: '#00BCD4' }]);
  });

  it('só exclui depois de confirmar, levando tudo que é da matéria', async () => {
    const { id } = await repositorioMaterias.criar({ nome: 'Física', cor: '#F44336' });
    await repositorioTarefas.criar({ materiaId: id, titulo: 'Ler', prazo: null });
    abrir();
    await clicar('Excluir Física');
    await clicar('Cancelar');
    expect(await nomes()).toEqual(['Física']);

    await clicar('Excluir Física');
    const dialogo = screen.getByRole('dialog', { name: 'Excluir matéria?' });
    await userEvent.click(within(dialogo).getByRole('button', { name: 'Excluir' }));
    expect(
      await screen.findByRole('heading', { name: 'Nenhuma matéria cadastrada.' }),
    ).toBeInTheDocument();
    for (const tabela of banco.tables) expect(await tabela.count()).toBe(0);
  });

  it('avisa sobre registros corrompidos e apaga só eles, com o que é deles', async () => {
    await repositorioMaterias.criar({ nome: 'Boa', cor: '#F44336' });
    await banco.table('materias').add({ id: 'ruim', nome: '' });
    await banco.table('tarefas').add({ id: 't', materiaId: 'ruim' });
    abrir();
    expect(await screen.findByRole('alert')).toHaveTextContent('1 registro corrompido');
    await clicar('Apagar corrompidos');
    expect(screen.getByRole('dialog')).toHaveTextContent(
      '1 registro corrompido será apagado, junto com os itens ligados a ele.',
    );
    await clicar('Apagar');
    await waitFor(() => {
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
    expect(await banco.materias.count()).toBe(1);
    expect(await banco.tarefas.count()).toBe(0);
  });

  it('mostra o erro quando o banco falha', async () => {
    vi.spyOn(banco.materias, 'toArray').mockRejectedValue(new DOMException('x', 'SecurityError'));
    abrir();
    expect(
      await screen.findByRole('heading', { name: 'Não foi possível abrir as matérias.' }),
    ).toBeInTheDocument();
  });

  it('abre a matéria com a aba Kanban e o botão próprio dela', async () => {
    await repositorioMaterias.criar({ nome: 'Química', cor: '#4CAF50' });
    abrir();
    await userEvent.click(await screen.findByRole('link', { name: 'Química' }));
    expect(await screen.findByRole('button', { name: 'Nova tarefa' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Kanban' })).toHaveAttribute('aria-current', 'page');
    expect(screen.queryByRole('button', { name: 'Nova matéria' })).not.toBeInTheDocument();
    expect(document.title).toBe('Química | Grade');
  });
});

describe('formulário aberto', () => {
  const seguraASaida = () => {
    const evento = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(evento);
    return evento.defaultPrevented;
  };

  it('só segura a saída depois de algo digitado, e solta ao fechar', async () => {
    abrir();
    await clicar('Nova matéria');
    expect(seguraASaida()).toBe(false);
    await userEvent.type(screen.getByLabelText('Nome da matéria'), 'Física');
    expect(seguraASaida()).toBe(true);
    await clicar('Cancelar');
    await semDialogo();
    expect(seguraASaida()).toBe(false);
  });
});

describe('cópias órfãs', () => {
  it('apagar matérias corrompidas apaga também os rascunhos locais delas', async () => {
    await banco.materias.add({ id: 'ruim', nome: '' } as never);
    await banco.resumos.add({ id: 'r1', materiaId: 'ruim' } as never);
    gravarCopiaCrua('grade:rascunho:r1:aba', '{"texto":"x"}');
    abrir();
    await clicar('Apagar corrompidos');
    expect(screen.getByRole('dialog')).toHaveTextContent('também serão apagados: 1.');
    await userEvent.click(within(screen.getByRole('dialog')).getByText('Apagar'));
    await vi.waitFor(() => {
      expect(contarCopias()).toBe(0);
    });
  });
});
