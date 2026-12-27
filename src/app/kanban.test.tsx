import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { banco } from '@/repositories/banco';
import { repositorioMaterias } from '@/repositories/materias';
import { repositorioTarefas } from '@/repositories/tarefas';
import { rotas } from './rotas';

vi.mock('virtual:pwa-register/react', () => ({
  useRegisterSW: () => ({ needRefresh: [false, vi.fn()], updateServiceWorker: vi.fn() }),
}));

let materiaId = '';

function abrir() {
  const roteador = createMemoryRouter(rotas, {
    initialEntries: [`/materias/${materiaId}/kanban`],
  });
  return render(<RouterProvider router={roteador} />);
}

const clicar = async (nome: string) => {
  await userEvent.click(await screen.findByRole('button', { name: nome }));
};

const coluna = (nome: string) => screen.getByRole('region', { name: new RegExp(`^${nome}`) });
const titulos = (nome: string) =>
  within(coluna(nome))
    .queryAllByRole('heading', { level: 3 })
    .map((h) => h.textContent);

const criar = (titulo: string) => repositorioTarefas.criar({ materiaId, titulo, prazo: null });

const semDialogo = () =>
  waitFor(() => {
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

beforeEach(async () => {
  await Promise.all(banco.tables.map((tabela) => tabela.clear()));
  materiaId = (await repositorioMaterias.criar({ nome: 'Cálculo', cor: '#3F51B5' })).id;
});

describe('kanban', () => {
  it('mostra as quatro colunas na ordem', async () => {
    abrir();
    await screen.findByRole('button', { name: 'Nova tarefa' });
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual([
      'A fazer (0)',
      'Fazendo (0)',
      'Revisar (0)',
      'Feito (0)',
    ]);
  });

  it('cria com prazo opcional e persiste ao remontar', async () => {
    const tela = abrir();
    await clicar('Nova tarefa');
    await userEvent.type(screen.getByLabelText('Título'), '  Derivadas  ');
    await userEvent.type(screen.getByLabelText('Prazo (opcional)'), '2027-03-01');
    await clicar('Adicionar');
    await semDialogo();
    tela.unmount();
    abrir();
    expect(await screen.findByText('01/03/2027')).toBeInTheDocument();
    expect(titulos('A fazer')).toEqual(['Derivadas']);
  });

  it('recusa título vazio e cancelar limpa o formulário', async () => {
    abrir();
    await clicar('Nova tarefa');
    await clicar('Adicionar');
    expect(await screen.findByRole('alert')).toHaveTextContent('Título da tarefa: preencha');
    await userEvent.type(screen.getByLabelText('Título'), 'Rascunho');
    await clicar('Cancelar');
    await clicar('Nova tarefa');
    expect(screen.getByLabelText('Título')).toHaveValue('');
    expect((await repositorioTarefas.listar(materiaId)).itens).toEqual([]);
  });

  it('edita título e remove o prazo', async () => {
    await repositorioTarefas.criar({ materiaId, titulo: 'Ler', prazo: '2027-01-10' });
    abrir();
    await clicar('Editar Ler');
    await userEvent.clear(screen.getByLabelText('Título'));
    await userEvent.type(screen.getByLabelText('Título'), 'Reler');
    await userEvent.clear(screen.getByLabelText('Prazo (opcional)'));
    await clicar('Salvar');
    await semDialogo();
    expect(titulos('A fazer')).toEqual(['Reler']);
    expect((await repositorioTarefas.listar(materiaId)).itens[0]?.prazo).toBeNull();
  });

  it('move de coluna e reordena sem arrastar, mantendo o foco e a ordem', async () => {
    await criar('Um');
    await criar('Dois');
    const tela = abrir();
    await clicar('Subir Dois');
    await waitFor(() => {
      expect(titulos('A fazer')).toEqual(['Dois', 'Um']);
    });
    await userEvent.selectOptions(screen.getByLabelText('Coluna de Um'), 'Feito');
    await waitFor(() => {
      expect(screen.getByLabelText('Coluna de Um')).toHaveFocus();
    });
    expect(await screen.findByText('“Um” movida para Feito, posição 1.')).toBeInTheDocument();
    tela.unmount();
    abrir();
    await screen.findByLabelText('Coluna de Um');
    expect(titulos('A fazer')).toEqual(['Dois']);
    expect(titulos('Feito')).toEqual(['Um']);
  });

  it('devolve o foco ao cartão mesmo com o movimento anterior ainda sendo gravado', async () => {
    await criar('Um');
    await criar('Dois');
    abrir();
    await screen.findByLabelText('Coluna de Um');
    vi.spyOn(repositorioTarefas, 'mover').mockReturnValue(new Promise<void>(() => undefined));
    await clicar('Subir Dois');
    await userEvent.selectOptions(screen.getByLabelText('Coluna de Um'), 'Feito');
    expect(screen.getByLabelText('Coluna de Um')).toHaveFocus();
  });

  it('exclui só depois de confirmar', async () => {
    await criar('Ler');
    abrir();
    await clicar('Excluir Ler');
    await clicar('Cancelar');
    expect(titulos('A fazer')).toEqual(['Ler']);
    await clicar('Excluir Ler');
    await clicar('Excluir');
    await waitFor(() => {
      expect(titulos('A fazer')).toEqual([]);
    });
    expect(await banco.tarefas.count()).toBe(0);
  });

  it('avisa e apaga tarefa corrompida', async () => {
    await banco.table('tarefas').add({ id: 'ruim', materiaId });
    await banco.table('tarefas').add({ id: 'pior', materiaId });
    abrir();
    await clicar('Apagar corrompidos');
    expect(screen.getByRole('dialog')).toHaveTextContent(
      '2 registros corrompidos serão apagados, junto com os itens ligados a eles.',
    );
    await clicar('Apagar');
    await waitFor(() => {
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
    expect(await banco.tarefas.count()).toBe(0);
  });

  it('mostra o erro quando a gravação falha e mantém a tarefa no lugar', async () => {
    await criar('Ler');
    abrir();
    await screen.findByLabelText('Coluna de Ler');
    vi.spyOn(banco.tarefas, 'bulkPut').mockRejectedValue(
      new DOMException('x', 'QuotaExceededError'),
    );
    await userEvent.selectOptions(screen.getByLabelText('Coluna de Ler'), 'Feito');
    expect(await screen.findByRole('alert')).toHaveTextContent('Não há espaço livre');
    expect(titulos('A fazer')).toEqual(['Ler']);
  });
});
