import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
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

const acoes = (titulo: string) => clicar(`Ações de ${titulo}`);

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
  it('mostra as quatro colunas padrão na ordem', async () => {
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
    await acoes('Ler');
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
    await acoes('Um');
    await acoes('Dois');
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
    await screen.findByRole('button', { name: 'Ações de Um' });
    expect(titulos('A fazer')).toEqual(['Dois']);
    expect(titulos('Feito')).toEqual(['Um']);
  });

  it('devolve o foco ao cartão mesmo com o movimento anterior ainda sendo gravado', async () => {
    await criar('Um');
    await criar('Dois');
    abrir();
    await acoes('Um');
    await acoes('Dois');
    vi.spyOn(repositorioTarefas, 'mover').mockReturnValue(new Promise<void>(() => undefined));
    await clicar('Subir Dois');
    await userEvent.selectOptions(screen.getByLabelText('Coluna de Um'), 'Feito');
    expect(screen.getByLabelText('Coluna de Um')).toHaveFocus();
  });

  it('exclui só depois de confirmar', async () => {
    await criar('Ler');
    abrir();
    await acoes('Ler');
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
    await acoes('Ler');
    vi.spyOn(banco.tarefas, 'bulkPut').mockRejectedValue(
      new DOMException('x', 'QuotaExceededError'),
    );
    await userEvent.selectOptions(screen.getByLabelText('Coluna de Ler'), 'Feito');
    expect(await screen.findByRole('alert')).toHaveTextContent('Não há espaço livre');
    expect(titulos('A fazer')).toEqual(['Ler']);
  });

  it('renomeia, adiciona e remove etapas sem perder tarefas, e lembra a exibição', async () => {
    await repositorioTarefas.criar({
      materiaId,
      titulo: 'Ler',
      prazo: null,
      descricao: 'Capítulo 2',
      status: 'revisar',
    });
    const tela = abrir();
    expect(await screen.findByText('Capítulo 2')).toBeInTheDocument();
    await clicar('Personalizar quadro');
    await userEvent.clear(screen.getByLabelText('Nome da etapa 4'));
    await userEvent.type(screen.getByLabelText('Nome da etapa 4'), 'Concluído');
    await clicar('Remover Revisar');
    await clicar('Adicionar etapa');
    await userEvent.click(screen.getByLabelText('Só o título'));
    await userEvent.click(screen.getByLabelText('Uma embaixo da outra'));
    await clicar('Salvar');
    await semDialogo();
    tela.unmount();
    abrir();
    await screen.findByRole('button', { name: 'Ações de Ler' });
    expect(titulos('A fazer')).toEqual(['Ler']);
    expect(screen.queryByText('Capítulo 2')).not.toBeInTheDocument();
    const salvo = await repositorioMaterias.obter(materiaId);
    expect(salvo?.quadro?.layout).toBe('empilhado');
    expect(salvo?.quadro?.colunas.map((c) => c.nome)).toEqual([
      'A fazer',
      'Fazendo',
      'Concluído',
      'Nova etapa',
    ]);
    expect((await repositorioTarefas.listar(materiaId)).itens[0]?.status).toBe('aFazer');
  });

  it('aplica as cores escolhidas, com texto legível sobre o fundo, e restaura', async () => {
    await criar('Ler');
    abrir();
    await clicar('Personalizar quadro');
    fireEvent.input(screen.getByLabelText('Cor da etapa A fazer'), {
      target: { value: '#000000' },
    });
    fireEvent.input(screen.getByLabelText('Título das tarefas'), { target: { value: '#ff0000' } });
    await clicar('Salvar');
    await semDialogo();
    expect(coluna('A fazer').style.getPropertyValue('--etapa-fundo')).toBe('#000000');
    expect(coluna('A fazer').style.getPropertyValue('--etapa-texto')).toBe('#FFFFFF');
    const cartao = within(coluna('A fazer')).getByRole('listitem');
    expect(cartao.style.getPropertyValue('--cor-titulo')).toBe('#ff0000');

    await clicar('Personalizar quadro');
    await clicar('Restaurar todas as cores');
    await clicar('Salvar');
    await semDialogo();
    expect(coluna('A fazer').style.getPropertyValue('--etapa-fundo')).toBe('');
  });
});
