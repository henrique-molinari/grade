// @vitest-environment node
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { contraste } from '@/models/cores';

const css = readFileSync('src/styles/temas.css', 'utf8');

function coresDe(bloco: string): Record<string, string> {
  return Object.fromEntries(
    [...bloco.matchAll(/--cor-([\w-]+):\s*(#[\da-f]{6})/gi)].map(
      ([, nome, hex]) => [String(nome), String(hex)] as const,
    ),
  );
}

const [claro = '', escuro = ''] = css.split('@media (prefers-color-scheme: dark)');
const temas = [
  { tema: 'claro', cores: coresDe(claro) },
  { tema: 'escuro', cores: coresDe(escuro) },
];

const pares = [
  { frente: 'texto', fundo: 'fundo', minimo: 4.5 },
  { frente: 'texto', fundo: 'superficie', minimo: 4.5 },
  { frente: 'texto-secundario', fundo: 'fundo', minimo: 4.5 },
  { frente: 'texto-secundario', fundo: 'superficie', minimo: 4.5 },
  { frente: 'sobre-primaria', fundo: 'primaria', minimo: 4.5 },
  { frente: 'borda', fundo: 'fundo', minimo: 3 },
  { frente: 'borda', fundo: 'superficie', minimo: 3 },
];

describe.each(temas)('tema $tema', ({ cores }) => {
  it.each(pares)('$frente sobre $fundo atinge $minimo:1', ({ frente, fundo, minimo }) => {
    expect(contraste(cores[frente] ?? '', cores[fundo] ?? '')).toBeGreaterThanOrEqual(minimo);
  });
});

it('os dois temas definem as mesmas cores', () => {
  expect(Object.keys(temas[1]?.cores ?? {})).toEqual(Object.keys(temas[0]?.cores ?? {}));
});
