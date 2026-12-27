import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { dataCurta, diaLocal, somarDias } from '@/models/semana';
import { banco } from '@/repositories/banco';
import { repositorioBlocos } from '@/repositories/blocos';
import { repositorioMaterias } from '@/repositories/materias';
import { repositorioTarefas } from '@/repositories/tarefas';
import { abrirAba, clicar, semDialogo } from './apoioTestes';

vi.mock('virtual:pwa-register/react', () => ({
  useRegisterSW: () => ({ needRefresh: [false, vi.fn()], updateServiceWorker: vi.fn() }),
}));

let materiaId = '';

const dia = (nome: string) => screen.getByRole('region', { name: nome });
const preencher = async (inicio: string, fim: string) => {
  for (const [rotulo, valor] of [
    ['Início', inicio],
    ['Fim', fim],
  ] as const) {
    await userEvent.clear(screen.getByLabelText(rotulo));
    await userEvent.type(screen.getByLabelText(rotulo), valor);
  }
};

beforeEach(async () => {
  await Promise.all(banco.tables.map((tabela) => tabela.clear()));
  materiaId = (await repositorioMaterias.criar({ nome: 'Cálculo', cor: '#3F51B5' })).id;
});

describe('planner', () => {
  it('cria, edita e exclui um horário, que persiste', async () => {
    const tela = abrirAba(materiaId, 'planner');
    await clicar('Novo horário');
    await userEvent.selectOptions(screen.getByLabelText('Dia'), 'Quarta-feira');
    await preencher('08:00', '09:30');
    await clicar('Adicionar');
    await semDialogo();
    tela.unmount();

    abrirAba(materiaId, 'planner');
    await clicar('Editar Quarta-feira, 08:00 às 09:30');
    await preencher('10:00', '11:00');
    await clicar('Salvar');
    await semDialogo();
    expect(within(dia('Quarta-feira')).getByRole('listitem')).toHaveTextContent('10:00 às 11:00');

    await clicar('Excluir Quarta-feira, 10:00 às 11:00');
    await clicar('Excluir');
    await waitFor(async () => {
      expect(await banco.blocos.count()).toBe(0);
    });
  });

  it('recusa fim antes do início e cancelar limpa', async () => {
    abrirAba(materiaId, 'planner');
    await clicar('Novo horário');
    await preencher('10:00', '10:00');
    await clicar('Adicionar');
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'O fim precisa ser depois do início.',
    );
    await clicar('Cancelar');
    await clicar('Novo horário');
    expect(screen.getByLabelText('Início')).toHaveValue('');
    expect(await banco.blocos.count()).toBe(0);
  });

  it('avisa a sobreposição sem impedir de salvar', async () => {
    await repositorioBlocos.criar({ materiaId, diaSemana: 1, inicio: '08:00', fim: '10:00' });
    abrirAba(materiaId, 'planner');
    await clicar('Novo horário');
    await preencher('09:00', '11:00');
    expect(within(screen.getByRole('dialog')).getByRole('status')).toHaveTextContent('se sobrepõe');
    await clicar('Adicionar');
    await semDialogo();
    expect(within(dia('Segunda-feira')).getAllByText('Sobrepõe outro horário')).toHaveLength(2);
  });

  it('mostra o prazo no dia certo e navega entre semanas', async () => {
    const hoje = diaLocal(new Date());
    await repositorioTarefas.criar({ materiaId, titulo: 'Entregar lista', prazo: hoje });
    await repositorioTarefas.criar({ materiaId, titulo: 'Prova', prazo: somarDias(hoje, 7) });
    abrirAba(materiaId, 'planner');
    const titulo = await screen.findByRole(
      'heading',
      { level: 3, current: 'date' },
      { timeout: 5000 },
    );
    expect(titulo).toHaveTextContent(dataCurta(hoje).slice(0, 5));
    expect(titulo.parentElement).toHaveTextContent('Prazo: Entregar lista (A fazer)');
    expect(screen.queryByText(/Prova/)).not.toBeInTheDocument();
    await clicar('Próxima semana');
    expect(screen.getByText(/Prova/)).toBeInTheDocument();
    expect(screen.queryByText(/Entregar lista/)).not.toBeInTheDocument();
    await clicar('Semana anterior');
    expect(screen.getByText(/Entregar lista/)).toBeInTheDocument();
    await clicar('Semana anterior');
    await clicar('Semana atual');
    expect(screen.getByText(/Entregar lista/)).toBeInTheDocument();
  });
});
