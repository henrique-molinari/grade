import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { RascunhoLocal } from '@/models/rascunho';
import {
  gravarCopiaCrua,
  limparArmazenamento,
  textosDasCopias,
} from '@/repositories/apoioTestesRascunhos';
import { banco } from '@/repositories/banco';
import { repositorioMaterias } from '@/repositories/materias';
import { repositorioRascunhos } from '@/repositories/rascunhosLocais';
import { repositorioResumos } from '@/repositories/resumos';
import { abrirAba, clicar, semDialogo } from './apoioTestes';

vi.mock('virtual:pwa-register/react', () => ({
  useRegisterSW: () => ({ needRefresh: [false, vi.fn()], updateServiceWorker: vi.fn() }),
}));

let materiaId = '';

const criar = (titulo: string, texto = '') =>
  repositorioResumos.criar({ materiaId, titulo, texto });
const campo = (titulo: string) =>
  screen.findByRole<HTMLTextAreaElement>(
    'textbox',
    { name: `Texto de ${titulo}` },
    { timeout: 5000 },
  );
const gravados = async () =>
  (await repositorioResumos.listar(materiaId)).itens.map((r) => [r.titulo, r.texto]);

const deixarCopia = (rascunho: RascunhoLocal) => {
  repositorioRascunhos.guardar('outra', rascunho);
};
beforeEach(async () => {
  limparArmazenamento();
  await Promise.all(banco.tables.map((tabela) => tabela.clear()));
  materiaId = (await repositorioMaterias.criar({ nome: 'Cálculo', cor: '#3F51B5' })).id;
});

describe('resumos', () => {
  it('apagar resumos corrompidos apaga os rascunhos órfãos e mantém os outros', async () => {
    const { id } = await criar('Limites');
    await banco.resumos.add({ id: 'ruim', materiaId } as never);
    deixarCopia({ resumoId: id, texto: 'de um que existe', base: null, enviado: null });
    gravarCopiaCrua('grade:rascunho:ruim:aba', '{"texto":"do corrompido"}');
    gravarCopiaCrua('grade:rascunho:sumido:aba', '{"texto":"de um excluído"}');
    abrirAba(materiaId, 'resumos');
    await clicar('Apagar corrompidos');
    await clicar('Apagar');

    await waitFor(() => {
      expect(textosDasCopias()).not.toContain('do corrompido');
      expect(textosDasCopias()).not.toContain('de um excluído');
    });
    expect(await banco.resumos.count()).toBe(1);
    // A cópia do resumo que existe não se perde: a tela a retoma e grava.
    await waitFor(async () => {
      expect(await gravados()).toEqual([['Limites', 'de um que existe']]);
    });
  });

  it('cria vários, renomeia e exclui com confirmação', async () => {
    abrirAba(materiaId, 'resumos');
    await clicar('Novo resumo');
    await userEvent.type(screen.getByLabelText('Título'), 'Limites');
    await clicar('Criar');
    await semDialogo();
    await campo('Limites');
    await clicar('Novo resumo');
    await userEvent.type(screen.getByLabelText('Título'), 'Séries');
    await clicar('Criar');
    await campo('Séries');

    await clicar('Renomear Séries');
    await userEvent.clear(screen.getByLabelText('Título'));
    await userEvent.type(screen.getByLabelText('Título'), 'Álgebra');
    await clicar('Salvar');
    await semDialogo();
    await campo('Álgebra');

    await clicar('Excluir Álgebra');
    await clicar('Cancelar');
    expect(await gravados()).toHaveLength(2);
    await clicar('Excluir Álgebra');
    await clicar('Excluir');
    await campo('Limites');
    expect(await gravados()).toEqual([['Limites', '']]);
  });

  it('cancelar limpa o formulário', async () => {
    abrirAba(materiaId, 'resumos');
    await clicar('Novo resumo');
    await userEvent.type(screen.getByLabelText('Título'), 'Rascunho');
    await clicar('Cancelar');
    await clicar('Novo resumo');
    expect(screen.getByLabelText('Título')).toHaveValue('');
  });

  it('salva sozinho depois da pausa, sem recriar o campo nem mover o cursor', async () => {
    await criar('Limites', 'ac');
    abrirAba(materiaId, 'resumos');
    const area = await campo('Limites');
    await userEvent.type(area, 'b', { initialSelectionStart: 1, initialSelectionEnd: 1 });
    expect(screen.getByText('Alterações não salvas')).toBeInTheDocument();
    expect(await screen.findByText('Salvo', {}, { timeout: 3000 })).toBeInTheDocument();
    expect(await gravados()).toEqual([['Limites', 'abc']]);
    expect(await campo('Limites')).toBe(area);
    expect(area.selectionStart).toBe(2);
    expect(area).toHaveFocus();
  });

  it('grava ao trocar de resumo e de aba, antes da pausa terminar', async () => {
    await criar('Um');
    await criar('Zero');
    const { roteador } = abrirAba(materiaId, 'resumos');
    await userEvent.type(await campo('Um'), 'primeiro');
    await clicar('Zero');
    await userEvent.type(await campo('Zero'), 'segundo');
    await userEvent.click(screen.getByRole('link', { name: 'Kanban' }));
    await waitFor(() => {
      expect(roteador.state.location.pathname).toContain('kanban');
    });
    await waitFor(async () => {
      expect(await gravados()).toEqual([
        ['Um', 'primeiro'],
        ['Zero', 'segundo'],
      ]);
    });
  });

  it('grava ao ocultar a página, com cópia local até gravar', async () => {
    await criar('Um');
    abrirAba(materiaId, 'resumos');
    await userEvent.type(await campo('Um'), 'texto');
    expect(textosDasCopias()).toEqual(['texto']);
    act(() => {
      window.dispatchEvent(new Event('pagehide'));
    });
    await waitFor(
      async () => {
        expect(await gravados()).toEqual([['Um', 'texto']]);
      },
      { timeout: 400 },
    );
    await screen.findByText('Salvo');
    expect(textosDasCopias()).toEqual([]);
  });

  it('só pede confirmação para sair quando a cópia local não cabe', async () => {
    await criar('Um');
    abrirAba(materiaId, 'resumos');
    const area = await campo('Um');
    const sair = () => {
      const evento = new Event('beforeunload', { cancelable: true });
      act(() => {
        window.dispatchEvent(evento);
      });
      return evento.defaultPrevented;
    };
    await userEvent.type(area, 'a');
    expect(sair()).toBe(false);
    await screen.findByText('Salvo');
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('x', 'QuotaExceededError');
    });
    await userEvent.type(area, 'b');
    expect(sair()).toBe(true);
    await screen.findByText('Salvo');
    expect(sair()).toBe(false);
  });

  it('retoma a cópia deixada por uma recarga e a grava', async () => {
    const { id } = await criar('Um', 'antigo');
    deixarCopia({ resumoId: id, texto: 'não gravado', base: null, enviado: null });
    abrirAba(materiaId, 'resumos');
    expect(await campo('Um')).toHaveValue('não gravado');
    await screen.findByText('Salvo');
    expect(await gravados()).toEqual([['Um', 'não gravado']]);
    expect(textosDasCopias()).toEqual([]);
  });

  it('ignora e apaga cópia local inválida', async () => {
    const { id } = await criar('Um', 'bom');
    gravarCopiaCrua(`grade:rascunho:${id}:x`, '{"texto": 1}');
    abrirAba(materiaId, 'resumos');
    expect(await campo('Um')).toHaveValue('bom');
    expect(textosDasCopias()).toEqual([]);
  });

  it('apaga a cópia local ao excluir o resumo ou a matéria', async () => {
    const um = await criar('Um');
    const dois = await criar('Zero');
    const copia = (resumoId: string) => {
      deixarCopia({ resumoId, texto: 'x', base: 'outra', enviado: null });
    };
    copia(dois.id);
    abrirAba(materiaId, 'resumos');
    await campo('Um');
    await clicar('Excluir Um');
    copia(um.id);
    await clicar('Excluir');
    await campo('Zero');
    expect(textosDasCopias()).toEqual(['x']);
    await userEvent.click(screen.getByRole('link', { name: 'Grade, ir para o início' }));
    await clicar('Excluir Cálculo');
    await clicar('Excluir');
    await semDialogo();
    expect(textosDasCopias()).toEqual([]);
  });

  it('não sobrescreve o texto gravado por outra aba: avisa e guarda os dois', async () => {
    const { id } = await criar('Um', 'base');
    abrirAba(materiaId, 'resumos');
    const area = await campo('Um');
    await repositorioResumos.salvarTexto(id, { texto: 'da outra aba', base: null });
    await userEvent.clear(area);
    await userEvent.type(area, 'o meu');
    expect(await screen.findByRole('alert', {}, { timeout: 3000 })).toHaveTextContent(
      'alterado em outra aba',
    );
    expect(await gravados()).toEqual([['Um', 'da outra aba']]);
    expect(textosDasCopias()).toEqual(['o meu']);
    await clicar('Guardar o meu em uma cópia e ver o outro');
    await waitFor(() => {
      expect(area).toHaveValue('da outra aba');
    });
    expect(await gravados()).toEqual([
      ['Um', 'da outra aba'],
      ['Um (minha versão)', 'o meu'],
    ]);
    expect(textosDasCopias()).toEqual([]);
  });

  it('mostra a falha, guarda o texto ao trocar de aba e permite tentar de novo', async () => {
    await criar('Um');
    abrirAba(materiaId, 'resumos');
    await userEvent.type(await campo('Um'), 'importante');
    const gravacao = vi
      .spyOn(banco.resumos, 'put')
      .mockRejectedValue(new DOMException('x', 'QuotaExceededError'));
    expect(await screen.findByRole('alert', {}, { timeout: 3000 })).toHaveTextContent(
      'Não há espaço livre',
    );
    expect(screen.getByText('Não salvo')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('link', { name: 'Kanban' }));
    await screen.findByRole('button', { name: 'Nova tarefa' });
    await userEvent.click(screen.getByRole('link', { name: 'Resumos' }));
    expect(await campo('Um')).toHaveValue('importante');
    gravacao.mockRestore();
    const tentar = screen.queryByRole('button', { name: 'Tentar salvar de novo' });
    if (tentar) await userEvent.click(tentar);
    await screen.findByText('Salvo');
    expect(await gravados()).toEqual([['Um', 'importante']]);
  });

  it('trata o texto como texto puro', async () => {
    await criar('Um', '<img src=x onerror=alert(1)>');
    abrirAba(materiaId, 'resumos');
    expect(await campo('Um')).toHaveValue('<img src=x onerror=alert(1)>');
    expect(document.querySelector('img[src="x"]')).toBeNull();
  });
});
