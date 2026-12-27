import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { somWebm } from '@/repositories/apoioTestesAudio';
import { repositorioAudios } from '@/repositories/audios';
import { banco } from '@/repositories/banco';
import { repositorioMaterias } from '@/repositories/materias';
import { abrirAba, clicar, semDialogo } from './apoioTestes';

// O banco de teste só copia o Blob do Node; o do jsdom perderia o conteúdo.
vi.hoisted(() => {
  const { process } = globalThis as unknown as {
    process: { getBuiltinModule: (nome: string) => { Blob: typeof Blob } };
  };
  globalThis.Blob = process.getBuiltinModule('node:buffer').Blob;
});

vi.mock('virtual:pwa-register/react', () => ({
  useRegisterSW: () => ({ needRefresh: [false, vi.fn()], updateServiceWorker: vi.fn() }),
}));

const pararTrilha = vi.fn();
const pedirMicrofone = vi.fn();

class GravadorFalso {
  static isTypeSupported = (tipo: string) => tipo.startsWith('audio/webm');
  state = 'inactive';
  mimeType = 'audio/webm;codecs=opus';
  ondataavailable?: (evento: { data: Blob }) => void;
  onstop?: () => void;
  start() {
    this.state = 'recording';
  }
  stop() {
    this.state = 'inactive';
    queueMicrotask(() => {
      this.ondataavailable?.({ data: somWebm() });
      this.onstop?.();
    });
  }
}

/** true quando o navegador pediria confirmação para sair. */
const seguraASaida = () => {
  const evento = new Event('beforeunload', { cancelable: true });
  window.dispatchEvent(evento);
  return evento.defaultPrevented;
};

let materiaId = '';
const gravados = async () => (await repositorioAudios.listar(materiaId)).itens;

beforeEach(async () => {
  await Promise.all(banco.tables.map((tabela) => tabela.clear()));
  materiaId = (await repositorioMaterias.criar({ nome: 'Cálculo', cor: '#3F51B5' })).id;
  pararTrilha.mockClear();
  pedirMicrofone.mockReset();
  pedirMicrofone.mockResolvedValue({ getTracks: () => [{ stop: pararTrilha }] });
  vi.stubGlobal('MediaRecorder', GravadorFalso);
  Object.defineProperty(navigator, 'mediaDevices', {
    configurable: true,
    value: { getUserMedia: pedirMicrofone },
  });
  URL.createObjectURL = vi.fn(() => 'blob:audio');
  URL.revokeObjectURL = vi.fn();
});

afterEach(() => {
  vi.unstubAllGlobals();
  Reflect.deleteProperty(navigator, 'mediaDevices');
});

describe('áudios', () => {
  it('grava, solta o microfone, renomeia e exclui com confirmação', async () => {
    abrirAba(materiaId, 'audios');
    await clicar('Gravar áudio');
    await clicar('Parar e salvar');
    expect(pararTrilha).toHaveBeenCalled();
    const reprodutor = await screen.findByLabelText(/^Ouvir Gravação de/);
    expect(reprodutor).toHaveAttribute('src', 'blob:audio');

    await userEvent.click(screen.getByRole('button', { name: /^Renomear/ }));
    await userEvent.clear(screen.getByLabelText('Nome'));
    await userEvent.type(screen.getByLabelText('Nome'), 'Aula 1');
    await clicar('Salvar');
    await semDialogo();

    await clicar('Excluir Aula 1');
    await userEvent.click(within(screen.getByRole('dialog')).getByText('Excluir'));
    expect(await screen.findByText('Nenhum áudio nesta matéria.')).toBeInTheDocument();
    expect(await gravados()).toEqual([]);
  });

  it('sair da aba encerra, solta o microfone e salva o que foi gravado', async () => {
    const { roteador } = abrirAba(materiaId, 'audios');
    await clicar('Gravar áudio');
    await screen.findByRole('button', { name: 'Parar e salvar' });
    await act(() => roteador.navigate(`/materias/${materiaId}/kanban`));

    expect(pararTrilha).toHaveBeenCalled();
    await vi.waitFor(async () => {
      expect(await gravados()).toHaveLength(1);
    });
  });

  it('solta o microfone concedido depois de a pessoa já ter saído', async () => {
    let conceder: (fluxo: unknown) => void = () => undefined;
    pedirMicrofone.mockReturnValue(new Promise((resolver) => (conceder = resolver)));
    const { roteador } = abrirAba(materiaId, 'audios');
    await clicar('Gravar áudio');
    await vi.waitFor(() => {
      expect(pedirMicrofone).toHaveBeenCalled();
    });
    await act(() => roteador.navigate(`/materias/${materiaId}/kanban`));
    await act(() => {
      conceder({ getTracks: () => [{ stop: pararTrilha }] });
      return Promise.resolve();
    });

    expect(pararTrilha).toHaveBeenCalledOnce();
    expect(await gravados()).toEqual([]);
  });

  it('não pede o microfone se a pessoa sair antes da consulta do espaço terminar', async () => {
    let liberar: (usado: number) => void = () => undefined;
    const { roteador } = abrirAba(materiaId, 'audios');
    await screen.findByRole('button', { name: 'Gravar áudio' });
    const uso = vi
      .spyOn(repositorioAudios, 'usoTotal')
      .mockReturnValueOnce(new Promise((resolver) => (liberar = resolver)));
    await clicar('Gravar áudio');
    await act(() => roteador.navigate(`/materias/${materiaId}/kanban`));
    await act(() => {
      liberar(0);
      return Promise.resolve();
    });

    expect(uso).toHaveBeenCalled();
    expect(pedirMicrofone).not.toHaveBeenCalled();
  });

  it('segura a saída enquanto grava e enquanto há gravação não salva', async () => {
    const falha = vi.spyOn(banco.audios, 'add').mockRejectedValue(new Error('falhou'));
    abrirAba(materiaId, 'audios');
    await screen.findByRole('button', { name: 'Gravar áudio' });
    expect(seguraASaida()).toBe(false);
    await clicar('Gravar áudio');
    await screen.findByRole('button', { name: 'Parar e salvar' });
    expect(seguraASaida()).toBe(true);
    await clicar('Parar e salvar');
    await screen.findByText('Há uma gravação que ainda não foi salva.');
    expect(seguraASaida()).toBe(true);

    await clicar('Descartar gravação');
    expect(seguraASaida()).toBe(false);
    falha.mockRestore();
  });

  it.each([
    ['NotAllowedError', 'O acesso ao microfone foi negado.'],
    ['NotFoundError', 'Nenhum microfone foi encontrado neste aparelho.'],
    ['NotReadableError', 'O microfone não respondeu.'],
  ])('trata %s', async (nome, mensagem) => {
    pedirMicrofone.mockRejectedValue(new DOMException('x', nome));
    abrirAba(materiaId, 'audios');
    await clicar('Gravar áudio');
    expect(await screen.findByRole('alert')).toHaveTextContent(mensagem);
    expect(screen.getByRole('button', { name: 'Gravar áudio' })).toBeEnabled();
  });

  it('avisa quando o navegador não grava', async () => {
    Reflect.deleteProperty(navigator, 'mediaDevices');
    abrirAba(materiaId, 'audios');
    await clicar('Gravar áudio');
    expect(await screen.findByRole('alert')).toHaveTextContent('não permite gravar');
  });

  it('mantém a gravação que não pôde ser salva e permite tentar de novo', async () => {
    const falha = vi.spyOn(banco.audios, 'add').mockRejectedValue(new Error('falhou'));
    abrirAba(materiaId, 'audios');
    await clicar('Gravar áudio');
    await clicar('Parar e salvar');
    expect(await screen.findByText('Há uma gravação que ainda não foi salva.')).toBeInTheDocument();
    falha.mockRestore();

    await clicar('Tentar salvar de novo');
    await screen.findByLabelText(/^Ouvir Gravação de/);
    expect(await gravados()).toHaveLength(1);
  });
});
