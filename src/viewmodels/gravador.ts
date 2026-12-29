// Gravação pelo microfone. Fica fora da tela: sair da aba encerra e salva a gravação, e um
// áudio que não pôde ser salvo continua aqui até a pessoa decidir.
import { espacoParaGravar, FORMATOS_DE_GRAVACAO } from '@/models/audio';
import { LIMITES } from '@/models/validacao';
import { repositorioAudios } from '@/repositories/audios';
import { mensagemDeErro } from './useConsulta';

/** Folga para o último pedaço não passar do teto. */
const MARGEM = 256 * 1024;
const BITS_POR_SEGUNDO = 64_000;

interface Gravacao {
  materiaId: string;
  nome: string;
  blob: Blob;
  duracao: number;
}

export interface Gravador {
  fase: 'parado' | 'pedindo' | 'gravando' | 'salvando';
  segundos: number;
  erro: string | null;
  /** Por que a gravação foi encerrada sem a pessoa pedir. */
  aviso: string | null;
  naoSalvo: Gravacao | null;
}

const INICIAL: Gravador = {
  fase: 'parado',
  segundos: 0,
  erro: null,
  aviso: null,
  naoSalvo: null,
};

let estado = INICIAL;
let pedido = 0;
let encerrar: (() => void) | undefined;
const ouvintes = new Set<() => void>();
const aoSalvar = new Set<() => void>();

function publicar(mudancas: Partial<Gravador>): void {
  estado = { ...estado, ...mudancas };
  ouvintes.forEach((ouvinte) => {
    ouvinte();
  });
}

export const lerGravador = () => estado;

export function assinarGravador(ouvinte: () => void): () => void {
  ouvintes.add(ouvinte);
  return () => ouvintes.delete(ouvinte);
}

export function assinarSalvos(ouvinte: () => void): () => void {
  aoSalvar.add(ouvinte);
  return () => aoSalvar.delete(ouvinte);
}

function mensagemDoMicrofone(erro: unknown): string {
  const nome = erro instanceof Error || erro instanceof DOMException ? erro.name : '';
  if (nome === 'NotAllowedError' || nome === 'SecurityError') {
    return 'O acesso ao microfone foi negado. Libere-o nas permissões do site e tente de novo.';
  }
  if (nome === 'NotFoundError' || nome === 'OverconstrainedError') {
    return 'Nenhum microfone foi encontrado neste aparelho.';
  }
  if (nome === 'NotReadableError' || nome === 'AbortError') {
    return 'O microfone não respondeu. Confira se outro programa o está usando.';
  }
  return 'Não foi possível gravar neste navegador.';
}

const soltar = (fluxo: MediaStream) => {
  fluxo.getTracks().forEach((trilha) => {
    trilha.stop();
  });
};

export async function iniciarGravacao(materiaId: string): Promise<void> {
  if (estado.fase !== 'parado' || estado.naoSalvo) return;
  const meu = ++pedido;
  publicar({ fase: 'pedindo', segundos: 0, erro: null, aviso: null });
  const desistir = (erro: string) => {
    if (meu === pedido) publicar({ fase: 'parado', erro });
  };

  const midia = (navigator as Partial<Navigator>).mediaDevices;
  if (!midia || typeof MediaRecorder === 'undefined') {
    desistir('Este navegador não permite gravar áudio.');
    return;
  }
  const mimeType = FORMATOS_DE_GRAVACAO.find((tipo) => MediaRecorder.isTypeSupported(tipo));
  if (!mimeType) {
    desistir('Este navegador não grava em um formato aceito.');
    return;
  }

  let maximo: number;
  let fluxo: MediaStream;
  try {
    maximo = espacoParaGravar(await repositorioAudios.usoTotal());
    if (maximo <= MARGEM) {
      desistir('O limite de 200 MB de áudios foi atingido. Exclua algum para gravar.');
      return;
    }
  } catch (erro) {
    desistir(mensagemDeErro(erro));
    return;
  }
  // A pessoa saiu da aba durante a consulta: nem chega a pedir o microfone.
  if (meu !== pedido) return;
  try {
    fluxo = await midia.getUserMedia({ audio: true });
  } catch (erro) {
    desistir(mensagemDoMicrofone(erro));
    return;
  }
  // A pessoa saiu da aba enquanto o navegador perguntava.
  if (meu !== pedido) {
    soltar(fluxo);
    return;
  }

  try {
    gravar(materiaId, fluxo, mimeType, maximo);
  } catch (erro) {
    soltar(fluxo);
    desistir(mensagemDoMicrofone(erro));
  }
}

function gravar(materiaId: string, fluxo: MediaStream, mimeType: string, maximo: number): void {
  const gravador = new MediaRecorder(fluxo, { mimeType, audioBitsPerSecond: BITS_POR_SEGUNDO });
  const pedacos: Blob[] = [];
  let bytes = 0;
  const inicio = performance.now();
  const segundos = () => (performance.now() - inicio) / 1000;
  let fim: number | undefined;

  const parar = (aviso: string | null = null) => {
    if (fim !== undefined) return;
    fim = segundos();
    clearInterval(relogio);
    if (gravador.state !== 'inactive') gravador.stop();
    soltar(fluxo);
    publicar({ fase: 'salvando', aviso });
  };
  const relogio = setInterval(() => {
    publicar({ segundos: Math.floor(segundos()) });
    if (segundos() >= LIMITES.segundosAudio) parar('Gravação encerrada no limite de 4 horas.');
  }, 250);

  gravador.ondataavailable = ({ data }) => {
    pedacos.push(data);
    bytes += data.size;
    if (bytes >= maximo - MARGEM) parar('Gravação encerrada no limite de tamanho.');
  };
  // Também vale quando o navegador encerra sozinho, como ao desconectar o microfone.
  gravador.onstop = () => {
    parar('A gravação foi interrompida.');
    encerrar = undefined;
    const blob = new Blob(pedacos, { type: gravador.mimeType || mimeType });
    if (blob.size === 0) {
      publicar({ fase: 'parado', erro: 'Nada foi gravado.' });
      return;
    }
    void salvar({
      materiaId,
      nome: `Gravação de ${new Date().toLocaleString('pt-BR')}`,
      blob,
      duracao: Math.min(Math.max(fim ?? 0, 0.1), LIMITES.segundosAudio),
    });
  };

  gravador.start(1000);
  encerrar = () => {
    parar();
  };
  publicar({ fase: 'gravando' });
}

async function salvar(gravacao: Gravacao): Promise<void> {
  publicar({ fase: 'salvando', erro: null, naoSalvo: null });
  try {
    await repositorioAudios.criar(gravacao);
  } catch (erro) {
    publicar({ fase: 'parado', erro: mensagemDeErro(erro), naoSalvo: gravacao });
    return;
  }
  publicar({ fase: 'parado' });
  aoSalvar.forEach((ouvinte) => {
    ouvinte();
  });
}

export function pararGravacao(): void {
  encerrar?.();
}

/** Saída da aba: desiste do pedido em andamento ou encerra e salva o que foi gravado. */
export function sairDaGravacao(): void {
  if (estado.fase === 'pedindo') {
    pedido++;
    publicar({ fase: 'parado' });
  } else pararGravacao();
  if (estado.fase === 'parado') publicar({ erro: estado.naoSalvo ? estado.erro : null });
}

export function salvarDeNovo(): void {
  if (estado.fase === 'parado' && estado.naoSalvo) void salvar(estado.naoSalvo);
}

export function descartarGravacao(): void {
  publicar({ naoSalvo: null, erro: null });
}

window.addEventListener('beforeunload', (evento) => {
  if (estado.fase === 'gravando' || estado.fase === 'salvando' || estado.naoSalvo) {
    evento.preventDefault();
  }
});
