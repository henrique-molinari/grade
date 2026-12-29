import { z } from '@/models/validacao';

const MENSAGENS = {
  cota: 'Não há espaço livre neste navegador. Exclua materiais ou libere espaço e tente de novo.',
  indisponivel:
    'Não foi possível acessar os dados deste navegador. Recarregue a página e confira se o armazenamento está permitido (a navegação privada pode bloqueá-lo).',
  semServidor: 'Não foi possível falar com o servidor. Confira a internet e tente de novo.',
  recusado: 'O pedido foi recusado.',
  dadoInvalido: 'Os dados são inválidos.',
  naoEncontrado: 'Este item não existe mais.',
  materiaInexistente: 'Esta matéria não existe mais.',
  formatoAudio: 'O conteúdo do arquivo não é um áudio no formato informado.',
  limiteAudio: 'Os áudios guardados chegariam a mais de 200 MB. Exclua algum antes de continuar.',
  copiaInvalida: 'Este arquivo não é uma cópia válida do Grade.',
  copiaGrande: 'O arquivo passa do limite de 320 MB.',
  exportacaoGrande:
    'A cópia não foi gerada: passaria de 320 MB e não poderia ser importada. Exclua áudios ou resumos e exporte de novo.',
  exportacaoComRegistrosDemais:
    'A cópia não foi gerada: há registros demais de um mesmo tipo e ela não poderia ser importada.',
  desconhecido: 'Não foi possível concluir a operação. Tente de novo.',
} as const;

export type CodigoErro = keyof typeof MENSAGENS;

/** Único erro que sai dos repositórios; a mensagem pode ser mostrada à pessoa. */
export class ErroPersistencia extends Error {
  override readonly name = 'ErroPersistencia';
  readonly codigo: CodigoErro;

  constructor(codigo: CodigoErro, opcoes: { mensagem?: string | undefined; cause?: unknown } = {}) {
    super(opcoes.mensagem ?? MENSAGENS[codigo], { cause: opcoes.cause });
    this.codigo = codigo;
  }
}

const NOMES_INDISPONIVEL = new Set([
  'MissingAPIError',
  'OpenFailedError',
  'DatabaseClosedError',
  'InvalidStateError',
  'SecurityError',
  'UnknownError',
  'VersionError',
]);

/** Nomes do erro e dos que ele embrulha: o Dexie guarda a causa em "inner" ou em "failures". */
function nomesNaCadeia(erro: unknown): string[] {
  const nomes: string[] = [];
  let atual = erro;
  while (typeof atual === 'object' && atual !== null && nomes.length < 10) {
    const { name, inner, failures } = atual as Record<'name' | 'inner' | 'failures', unknown>;
    nomes.push(String(name));
    atual = inner ?? (Array.isArray(failures) ? (failures as unknown[])[0] : undefined);
  }
  return nomes;
}

function traduzir(erro: unknown): ErroPersistencia {
  if (erro instanceof ErroPersistencia) return erro;
  if (erro instanceof z.ZodError) {
    return new ErroPersistencia('dadoInvalido', { mensagem: erro.issues[0]?.message, cause: erro });
  }
  const nomes = nomesNaCadeia(erro);
  if (nomes.includes('QuotaExceededError')) return new ErroPersistencia('cota', { cause: erro });
  if (nomes.some((nome) => NOMES_INDISPONIVEL.has(nome))) {
    return new ErroPersistencia('indisponivel', { cause: erro });
  }
  return new ErroPersistencia('desconhecido', { cause: erro });
}

/** Executa uma operação do banco e converte qualquer falha em ErroPersistencia. */
export async function executar<T>(operacao: () => PromiseLike<T>): Promise<T> {
  try {
    return await operacao();
  } catch (erro) {
    throw traduzir(erro);
  }
}
