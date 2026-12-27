import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { banco } from '@/repositories/banco';
import { repositorioMaterias } from '@/repositories/materias';
import { repositorioQuestoes } from '@/repositories/questoes';
import { repositorioTentativas } from '@/repositories/tentativas';
import { abrirAba, clicar, semDialogo } from './apoioTestes';

vi.mock('virtual:pwa-register/react', () => ({
  useRegisterSW: () => ({ needRefresh: [false, vi.fn()], updateServiceWorker: vi.fn() }),
}));

let materiaId = '';

const criar = (enunciado: string, correta = 0) =>
  repositorioQuestoes.criar({ materiaId, enunciado, alternativas: ['sim', 'não'], correta });
const digitar = (rotulo: string, texto: string) =>
  userEvent.type(screen.getByLabelText(rotulo), texto);
const marcar = (questao: string, alternativa: string) =>
  userEvent.click(
    within(screen.getByRole('group', { name: new RegExp(questao) })).getByRole('radio', {
      name: alternativa,
    }),
  );

beforeEach(async () => {
  await Promise.all(banco.tables.map((tabela) => tabela.clear()));
  materiaId = (await repositorioMaterias.criar({ nome: 'Cálculo', cor: '#3F51B5' })).id;
});

describe('exercícios', () => {
  it('cadastra de 2 a 5 alternativas com uma correta, edita e exclui', async () => {
    abrirAba(materiaId, 'exercicios');
    await clicar('Nova questão');
    expect(screen.queryByRole('button', { name: /Remover/ })).not.toBeInTheDocument();
    await digitar('Enunciado', '2 + 2?');
    await digitar('Alternativa 1', '3');
    await digitar('Alternativa 2', '4');
    await clicar('Adicionar');
    expect(await screen.findByRole('alert')).toHaveTextContent('Marque a alternativa correta.');
    for (const n of [3, 4, 5]) {
      await clicar('Adicionar alternativa');
      await digitar(`Alternativa ${String(n)}`, `x${String(n)}`);
    }
    expect(screen.queryByRole('button', { name: 'Adicionar alternativa' })).not.toBeInTheDocument();
    // Remover uma anterior mantém marcada a mesma alternativa.
    await userEvent.click(screen.getByRole('radio', { name: 'Correta: alternativa 2' }));
    await clicar('Remover alternativa 1');
    expect(screen.getByRole('radio', { name: 'Correta: alternativa 1' })).toBeChecked();
    await clicar('Adicionar');
    await semDialogo();
    expect((await repositorioQuestoes.listar(materiaId)).itens[0]).toMatchObject({
      alternativas: ['4', 'x3', 'x4', 'x5'],
      correta: 0,
    });

    await clicar('Editar 2 + 2?');
    await userEvent.clear(screen.getByLabelText('Enunciado'));
    await digitar('Enunciado', 'Quanto é 2 + 2?');
    await clicar('Salvar');
    await semDialogo();
    await clicar('Excluir Quanto é 2 + 2?');
    await clicar('Excluir');
    expect(await screen.findByText('Nenhuma questão nesta matéria.')).toBeInTheDocument();
  });

  it('cancelar limpa o formulário', async () => {
    abrirAba(materiaId, 'exercicios');
    await clicar('Nova questão');
    await digitar('Enunciado', 'rascunho');
    await clicar('Cancelar');
    await clicar('Nova questão');
    expect(screen.getByLabelText('Enunciado')).toHaveValue('');
  });

  it('pratica, corrige, grava o resultado e mostra o histórico', async () => {
    await criar('Primeira');
    await criar('Segunda', 1);
    const tela = abrirAba(materiaId, 'exercicios');
    await clicar('Praticar');
    await marcar('Primeira', 'sim');
    await clicar('Corrigir');
    expect(screen.getByRole('alert')).toHaveTextContent('Responda todas as questões');
    await marcar('Segunda', 'sim');
    await clicar('Corrigir');
    expect(screen.getByText('Resultado: 1 de 2.')).toBeInTheDocument();
    expect(screen.getByText('✓ Você acertou.')).toBeInTheDocument();
    expect(screen.getByText('✗ Você errou. Resposta certa: não')).toBeInTheDocument();
    const historico = await screen.findByRole('region', { name: 'Histórico' });
    expect(within(historico).getByRole('listitem')).toHaveTextContent('1 de 2 (50%)');

    await clicar('Praticar de novo');
    expect(screen.getAllByRole('radio').some((r) => (r as HTMLInputElement).checked)).toBe(false);
    await clicar('Cancelar');
    expect((await repositorioTentativas.listar(materiaId)).itens).toHaveLength(1);
    tela.unmount();
    abrirAba(materiaId, 'exercicios');
    expect(await screen.findByText(/1 de 2 \(50%\)/, {}, { timeout: 5000 })).toBeInTheDocument();
  });

  it('avisa e apaga registros corrompidos do histórico', async () => {
    await banco.table('tentativas').add({ id: 'ruim', materiaId });
    abrirAba(materiaId, 'exercicios');
    await clicar('Apagar corrompidos');
    await clicar('Apagar');
    await waitFor(async () => {
      expect(await banco.tentativas.count()).toBe(0);
    });
  });
});

describe('resultado não guardado', () => {
  it('permite tentar registrar de novo', async () => {
    const materia = await repositorioMaterias.criar({ nome: 'Retentativa', cor: '#3F51B5' });
    await repositorioQuestoes.criar({
      materiaId: materia.id,
      enunciado: '2 + 2?',
      alternativas: ['3', '4'],
      correta: 1,
    });
    const falha = vi.spyOn(banco.tentativas, 'add').mockRejectedValue(new Error('falhou'));
    abrirAba(materia.id, 'exercicios');
    await clicar('Praticar');
    await userEvent.click(screen.getByRole('radio', { name: '4' }));
    await clicar('Corrigir');
    expect(await screen.findByText(/O resultado não foi guardado/)).toBeInTheDocument();
    falha.mockRestore();

    await clicar('Tentar registrar de novo');
    await vi.waitFor(async () => {
      expect(await banco.tentativas.where('materiaId').equals(materia.id).count()).toBe(1);
    });
    expect(screen.queryByText(/O resultado não foi guardado/)).not.toBeInTheDocument();
  });
});
