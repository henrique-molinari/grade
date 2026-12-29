import type { Announcements, ScreenReaderInstructions, UniqueIdentifier } from '@dnd-kit/core';

export const instrucoes: ScreenReaderInstructions = {
  draggable:
    'Para mover, pressione espaço ou Enter, use as setas e pressione de novo para soltar. Esc cancela.',
};

/** Textos em português para o leitor de tela; "nome" traduz o id em título ou coluna. */
export function anuncios(nome: (id: UniqueIdentifier) => string): Announcements {
  return {
    onDragStart: ({ active }) => `Movendo “${nome(active.id)}”.`,
    onDragOver: ({ active, over }) =>
      // Sobre si mesmo, no início do arraste, não há o que dizer.
      over && over.id !== active.id
        ? `“${nome(active.id)}” está sobre ${nome(over.id)}.`
        : undefined,
    onDragEnd: ({ active }) => `“${nome(active.id)}” foi solta.`,
    onDragCancel: ({ active }) => `Movimento de “${nome(active.id)}” cancelado.`,
  };
}
