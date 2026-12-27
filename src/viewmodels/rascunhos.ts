// Texto dos resumos em edição. Fica fora da tela para sobreviver à troca de aba, com uma cópia
// local síncrona do que ainda não foi gravado, para sobreviver a uma recarga.
import { mudouPorFora } from '@/models/rascunho';
import type { Resumo } from '@/models/resumo';
import { LIMITES } from '@/models/validacao';
import { ErroPersistencia } from '@/repositories/erros';
import { repositorioRascunhos } from '@/repositories/rascunhosLocais';
import { repositorioResumos } from '@/repositories/resumos';
import { mensagemDeErro } from './useConsulta';

const ESPERA_SALVAMENTO = 600;

export interface Rascunho {
  texto: string;
  estado: 'salvo' | 'pendente' | 'salvando' | 'erro' | 'conflito';
  erro: string | null;
}

interface Entrada {
  foto: Rascunho;
  /** Texto e data do resumo como estão no banco, até onde esta aba sabe. */
  gravado: string;
  base: string | null;
  enviado: string | null;
  /** Identifica a cópia local desta edição. */
  copia: string;
  temCopia: boolean;
  /** Uma gravação por vez: cada uma parte da data deixada pela anterior. */
  fila: Promise<void>;
  espera?: ReturnType<typeof setTimeout>;
}

const entradas = new Map<string, Entrada>();
const telasAbertas = new Map<string, number>();
const ouvintes = new Set<() => void>();

const avisar = () => {
  ouvintes.forEach((ouvinte) => {
    ouvinte();
  });
};

function publicar(entrada: Entrada, foto: Partial<Rascunho>): void {
  entrada.foto = { ...entrada.foto, ...foto };
  avisar();
}

function copiar(id: string, entrada: Entrada): void {
  const { base, enviado, copia } = entrada;
  const rascunho = { resumoId: id, texto: entrada.foto.texto, base, enviado };
  entrada.temCopia = repositorioRascunhos.guardar(copia, rascunho);
}

function apagarCopia(id: string, entrada: Entrada): void {
  repositorioRascunhos.remover(id, entrada.copia);
  entrada.temCopia = false;
}

export function assinar(ouvinte: () => void): () => void {
  ouvintes.add(ouvinte);
  return () => ouvintes.delete(ouvinte);
}

export function lerRascunho(id: string): Rascunho | undefined {
  return entradas.get(id)?.foto;
}

/** Começa a edição a partir do resumo gravado, retomando a cópia local se houver. */
export function iniciar(resumo: Resumo): void {
  const { id } = resumo;
  // Leitura que termina depois de a tela fechar não fica guardada, para não envelhecer.
  if (entradas.has(id) || !telasAbertas.has(id)) return;
  const entrada: Entrada = {
    foto: { texto: resumo.texto, estado: 'salvo', erro: null },
    gravado: resumo.texto,
    base: resumo.atualizadoEm ?? null,
    enviado: null,
    copia: crypto.randomUUID(),
    temCopia: false,
    fila: Promise.resolve(),
  };
  entradas.set(id, entrada);
  const guardado = repositorioRascunhos.retirar(id);
  if (guardado && guardado.texto !== resumo.texto) {
    const conflito = mudouPorFora(resumo, guardado);
    if (conflito) entrada.base = guardado.base;
    entrada.foto = {
      texto: guardado.texto,
      estado: conflito ? 'conflito' : 'pendente',
      erro: null,
    };
    copiar(id, entrada);
    if (!conflito) void salvar(id);
  }
  avisar();
}

export function escrever(id: string, texto: string): void {
  const entrada = entradas.get(id);
  if (!entrada) return;
  clearTimeout(entrada.espera);
  const conflito = entrada.foto.estado === 'conflito';
  if (!conflito) entrada.espera = setTimeout(() => void salvar(id), ESPERA_SALVAMENTO);
  entrada.foto = { texto, estado: conflito ? 'conflito' : 'pendente', erro: null };
  copiar(id, entrada);
  avisar();
}

export function descartar(id: string): void {
  clearTimeout(entradas.get(id)?.espera);
  entradas.delete(id);
  repositorioRascunhos.removerDoResumo(id);
  avisar();
}

/** Grava agora o que estiver pendente. */
export function salvar(id: string): Promise<void> {
  const entrada = entradas.get(id);
  if (!entrada) return Promise.resolve();
  clearTimeout(entrada.espera);
  entrada.fila = entrada.fila.then(() => gravar(id, entrada));
  return entrada.fila;
}

async function gravar(id: string, entrada: Entrada): Promise<void> {
  const { texto, estado } = entrada.foto;
  if (entradas.get(id) !== entrada || estado === 'conflito') return;
  if (texto === entrada.gravado) {
    apagarCopia(id, entrada);
    publicar(entrada, { estado: 'salvo', erro: null });
    return;
  }
  entrada.enviado = texto;
  copiar(id, entrada);
  publicar(entrada, { estado: 'salvando', erro: null });
  try {
    const resumo = await repositorioResumos.salvarTexto(id, { texto, base: entrada.base });
    if (entradas.get(id) !== entrada) return;
    entrada.enviado = null;
    if (!resumo) {
      copiar(id, entrada);
      publicar(entrada, { estado: 'conflito' });
      return;
    }
    entrada.gravado = texto;
    entrada.base = resumo.atualizadoEm ?? null;
    // Se a pessoa escreveu mais enquanto gravava, o estado continua pendente.
    if (entrada.foto.texto === texto) {
      apagarCopia(id, entrada);
      publicar(entrada, { estado: 'salvo', erro: null });
    } else copiar(id, entrada);
  } catch (erro) {
    entrada.enviado = null;
    // Excluído (aqui ou em outra aba) e fora da tela: não há mais onde gravar.
    const sumiu = erro instanceof ErroPersistencia && erro.codigo === 'naoEncontrado';
    if (sumiu && !telasAbertas.has(id)) descartar(id);
    else publicar(entrada, { estado: 'erro', erro: mensagemDeErro(erro) });
  }
}

/** Conflito: o texto desta aba vira outro resumo e este passa a mostrar o que está gravado. */
export async function separarCopia(id: string, materiaId: string, titulo: string): Promise<void> {
  const entrada = entradas.get(id);
  if (!entrada) return;
  let { texto } = entrada.foto;
  const sufixo = ' (minha versão)';
  const nova = await repositorioResumos.criar({
    materiaId,
    titulo: titulo.slice(0, LIMITES.tituloResumo - sufixo.length) + sufixo,
    texto,
  });
  const atual = await repositorioResumos.obter(id);
  // O que foi escrito durante a cópia também vai para ela.
  while (entrada.foto.texto !== texto) {
    texto = entrada.foto.texto;
    await repositorioResumos.atualizar(nova.id, { texto });
  }
  apagarCopia(id, entrada);
  if (!atual) {
    descartar(id);
    return;
  }
  entrada.gravado = atual.texto;
  entrada.base = atual.atualizadoEm ?? null;
  publicar(entrada, { texto: atual.texto, estado: 'salvo', erro: null });
}

export function abrirTela(id: string): void {
  telasAbertas.set(id, (telasAbertas.get(id) ?? 0) + 1);
}

export async function fecharTela(id: string): Promise<void> {
  const restantes = (telasAbertas.get(id) ?? 1) - 1;
  if (restantes > 0) telasAbertas.set(id, restantes);
  else telasAbertas.delete(id);
  await salvar(id);
  // Gravado, ou com cópia local: nada precisa ficar em memória depois de a tela fechar.
  const entrada = entradas.get(id);
  if (!telasAbertas.has(id) && (entrada?.foto.estado === 'salvo' || entrada?.temCopia)) {
    entradas.delete(id);
  }
}

function salvarTudo(): void {
  for (const id of entradas.keys()) void salvar(id);
}

window.addEventListener('pagehide', salvarTudo);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') salvarTudo();
});
// Só quando a cópia local não coube é que sair perderia texto: aí o navegador pede confirmação.
window.addEventListener('beforeunload', (evento) => {
  salvarTudo();
  const emRisco = [...entradas.values()].some(
    (entrada) => entrada.foto.estado !== 'salvo' && !entrada.temCopia,
  );
  if (emRisco) evento.preventDefault();
});
