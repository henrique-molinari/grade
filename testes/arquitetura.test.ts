// @vitest-environment node
import { ESLint } from 'eslint';
import tseslint from 'typescript-eslint';
import { describe, expect, it } from 'vitest';

const REGRAS_MVVM = [
  'no-restricted-imports',
  'no-restricted-syntax',
  'no-restricted-globals',
  'no-restricted-properties',
];

// Usa a configuração real; só desliga a checagem por tipos, que exige arquivos em disco.
const eslint = new ESLint({
  overrideConfig: [
    {
      files: ['**/*.{ts,tsx}'],
      ...tseslint.configs.disableTypeChecked,
      languageOptions: { parserOptions: { projectService: false, project: false } },
    },
  ],
});

async function violacoes(filePath: string, codigo: string): Promise<string[]> {
  const [resultado] = await eslint.lintText(codigo, { filePath });
  const mensagens = resultado?.messages ?? [];
  expect(mensagens.filter((m) => m.fatal)).toEqual([]);
  return mensagens.map((m) => m.ruleId ?? '').filter((regra) => REGRAS_MVVM.includes(regra));
}

describe('o lint barra violações do MVVM', () => {
  it.each([
    ['src/views/X.tsx', "import { r } from '@/repositories/materias'; r();"],
    ['src/views/a/X.tsx', "import { r } from '../../repositories/materias'; r();"],
    ['src/views/X.tsx', "import Dexie from 'dexie'; new Dexie('x');"],
    ['src/views/X.tsx', "export { r } from '@/repositories/materias';"],
    ['src/views/X.tsx', "void import('@/repositories/materias');"],
    ['src/views/X.tsx', "import { create } from 'zustand'; create();"],
    ['src/views/X.tsx', "localStorage.setItem('a', 'b');"],
    ['src/views/X.tsx', "window.localStorage.setItem('a', 'b');"],
    ['src/views/X.tsx', "window['sessionStorage'].clear();"],
    ['src/views/X.tsx', 'const { localStorage: l } = window; l.clear();'],
    ['src/views/X.tsx', "import '/src/repositories/x';"],
    ['src/views/X.tsx', 'void import(`@/repositories/x`);'],
    ['src/viewmodels/useX.ts', "globalThis.indexedDB.open('x');"],
    ['src/viewmodels/useX.ts', "import { X } from '@/views/X'; X();"],
    ['src/viewmodels/useX.ts', "import { X } from '../views/comum/X'; X();"],
    ['src/viewmodels/useX.ts', "import { rotas } from '@/app/rotas'; rotas();"],
    ['src/viewmodels/useX.ts', "import Dexie from 'dexie'; new Dexie('x');"],
    ['src/viewmodels/useX.tsx', 'export const X = () => <p>oi</p>;'],
    ['src/viewmodels/useX.ts', "indexedDB.open('x');"],
    ['src/models/x.ts', "import { r } from '@/repositories/materias'; r();"],
    ['src/models/x.ts', "import { useX } from '../viewmodels/useX'; useX();"],
    ['src/models/x.ts', "import { X } from '@/views/X'; X();"],
    ['src/models/x.ts', "import { useState } from 'react'; useState();"],
    ['src/models/x.ts', "import Dexie from 'dexie'; new Dexie('x');"],
    ['src/models/x.ts', "import { z } from 'zod'; z.string();"],
    ['src/repositories/x.ts', "import { z } from 'zod'; z.string();"],
    ['src/viewmodels/useX.ts', "import { z } from 'zod'; z.string();"],
    ['src/views/X.tsx', "import { z } from 'zod/mini'; z.string();"],
    ['src/app/x.ts', "import { z } from 'zod'; z.string();"],
    ['src/app/x.ts', "export { z } from 'zod';"],
    ['src/app/x.ts', "void import('zod');"],
    ['src/models/x.ts', "void import('zod');"],
    ['src/repositories/x.ts', "void import('zod/v4');"],
    ['src/repositories/x.ts', "import { useX } from '@/viewmodels/useX'; useX();"],
    ['src/repositories/x.ts', "import { X } from '../views/X'; X();"],
  ])('%s: %s', async (arquivo, codigo) => {
    expect(await violacoes(arquivo, codigo)).toHaveLength(1);
  });
});

describe('o lint aceita as dependências permitidas', () => {
  it.each([
    ['src/views/X.tsx', "import { useX } from '@/viewmodels/useX'; useX();"],
    ['src/views/a/X.tsx', "import e from './X.module.css'; import { Y } from '../b/Y'; Y(e);"],
    // Decisão: a view pode ler tipos e constantes do model.
    ['src/views/X.tsx', "import { CORES_MATERIA } from '@/models/cores'; CORES_MATERIA.at(0);"],
    ['src/views/X.tsx', "import type { M } from '@/models/materia'; export type P = M;"],
    ['src/viewmodels/useX.ts', "import { r } from '@/repositories/materias'; r();"],
    ['src/viewmodels/useX.ts', "import { create } from 'zustand'; create();"],
    ['src/repositories/x.ts', "import Dexie from 'dexie'; new Dexie('x');"],
    ['src/repositories/x.ts', "import { m } from '@/models/materia'; m();"],
    ['src/app/x.tsx', "import { X } from '@/views/X'; void import('@/views/Y'); X();"],
    ['src/models/x.ts', "import { z } from './validacao'; import { y } from './y'; y(z);"],
  ])('%s: %s', async (arquivo, codigo) => {
    expect(await violacoes(arquivo, codigo)).toEqual([]);
  });
});
