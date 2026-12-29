import { textoObrigatorio, z } from './validacao';

export const MIN_COLUNAS = 2;
export const MAX_COLUNAS = 12;

const esquemaCorLivre = z.string().regex(/^#[0-9a-f]{6}$/i, 'Cor inválida.');

/** O que pode ganhar cor própria; ausente, segue o tema. */
export const PARTES_DO_QUADRO = [
  ['fundoEtapa', 'Fundo das etapas'],
  ['tituloEtapa', 'Nome das etapas'],
  ['fundoCartao', 'Fundo dos cartões'],
  ['titulo', 'Título das tarefas'],
  ['descricao', 'Descrição'],
  ['prazo', 'Prazo'],
] as const;

export type ParteDoQuadro = (typeof PARTES_DO_QUADRO)[number][0];

const esquemaCores = z.strictObject({
  fundoEtapa: esquemaCorLivre.optional(),
  tituloEtapa: esquemaCorLivre.optional(),
  fundoCartao: esquemaCorLivre.optional(),
  titulo: esquemaCorLivre.optional(),
  descricao: esquemaCorLivre.optional(),
  prazo: esquemaCorLivre.optional(),
});

export type CoresDoQuadro = z.infer<typeof esquemaCores>;

export const esquemaColuna = z.strictObject({
  id: z.string().min(1).max(40),
  nome: textoObrigatorio('Nome da etapa', 30),
  /** Fundo só desta etapa. */
  cor: esquemaCorLivre.optional(),
});

/** Como o kanban de uma matéria é montado. */
export const esquemaQuadro = z.strictObject({
  colunas: z
    .array(esquemaColuna)
    .min(MIN_COLUNAS, `Use pelo menos ${String(MIN_COLUNAS)} etapas.`)
    .max(MAX_COLUNAS, `Use no máximo ${String(MAX_COLUNAS)} etapas.`)
    // RN-018
    .refine(
      (colunas) =>
        new Set(colunas.map((c) => c.id)).size === colunas.length &&
        new Set(colunas.map((c) => c.nome.toLocaleLowerCase('pt-BR'))).size === colunas.length,
      'Há etapas repetidas.',
    ),
  /** "lado" é a esteira, uma ao lado da outra. */
  layout: z.enum(['lado', 'empilhado']),
  cartao: z.enum(['titulo', 'completo']),
  cores: esquemaCores.optional(),
});

export type Quadro = z.infer<typeof esquemaQuadro>;
export type Coluna = Quadro['colunas'][number];

export const QUADRO_PADRAO: Quadro = {
  colunas: [
    { id: 'aFazer', nome: 'A fazer' },
    { id: 'fazendo', nome: 'Fazendo' },
    { id: 'revisar', nome: 'Revisar' },
    { id: 'feito', nome: 'Feito' },
  ],
  layout: 'lado',
  cartao: 'completo',
};

export const quadroDe = (materia: { quadro?: Quadro | undefined }): Quadro =>
  materia.quadro ?? QUADRO_PADRAO;

/** Etapa da tarefa; a que aponta para uma etapa que não existe aparece na primeira. */
export function colunaDe(quadro: Quadro, status: string): Coluna {
  const coluna = quadro.colunas.find((c) => c.id === status) ?? quadro.colunas[0];
  if (!coluna) throw new Error('Quadro sem etapas.');
  return coluna;
}

/** RN-019: a última etapa é a de concluídas. */
export function concluida(quadro: Quadro, status: string): boolean {
  return colunaDe(quadro, status).id === quadro.colunas.at(-1)?.id;
}
