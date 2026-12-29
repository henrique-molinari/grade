import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import reactHooks from 'eslint-plugin-react-hooks';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

/**
 * Casa um import da camada por alias (@/views/x), relativo (../views/x) ou da raiz (/src/views/x).
 * @param {string[]} nomes
 */
const camadas = (...nomes) => `^(@|\\.{1,2}|/src)(/.*)?/(${nomes.join('|')})(/|$)`;
/**
 * Casa o pacote e seus subcaminhos (react, react/jsx-runtime).
 * @param {string[]} nomes
 */
const pacotes = (...nomes) => `^(${nomes.join('|')})(/|$)`;

const zodDireto = {
  regex: pacotes('zod'),
  message: 'Importe z de @/models/validacao, que configura o Zod para a política de conteúdo.',
};

/**
 * Proíbe os módulos em import, export from e import() dinâmico, que no-restricted-imports não vê.
 * @param {{ regex: string, message: string }[]} modulos
 * @param {{ selector: string, message: string }[]} [sintaxe]
 * @returns {import('eslint').Linter.RulesRecord}
 */
const semImportar = (modulos, sintaxe = []) => ({
  'no-restricted-imports': ['error', { patterns: modulos }],
  'no-restricted-syntax': [
    'error',
    ...modulos.map(({ regex, message }) => ({
      selector: `ImportExpression[source.value=/${regex.replaceAll('/', '\\/')}/]`,
      message,
    })),
    {
      selector: "ImportExpression[source.type!='Literal']",
      message: 'import() só com texto literal, para o lint conferir a camada.',
    },
    ...sintaxe,
  ],
});

/**
 * Uma camada do MVVM: o que ela não pode importar nem acessar.
 * @param {string} pasta
 * @param {{ proibidos: string[], mensagem: string, sintaxe?: { selector: string, message: string }[] }} opcoes
 * @returns {import('eslint').Linter.Config}
 */
function camada(pasta, { proibidos, mensagem, sintaxe = [] }) {
  return {
    files: [`src/${pasta}/**/*.{ts,tsx}`],
    ignores: ['**/*.test.{ts,tsx}'],
    rules: semImportar([{ regex: proibidos.join('|'), message: mensagem }, zodDireto], sintaxe),
  };
}

const armazenamentos = ['indexedDB', 'localStorage', 'sessionStorage'];
const mensagemArmazenamento = 'Persistência só nos repositórios.';

/** @type {import('eslint').Linter.RulesRecord} */
const semArmazenamentoDireto = {
  'no-restricted-globals': [
    'error',
    ...armazenamentos.map((name) => ({ name, message: mensagemArmazenamento })),
  ],
  'no-restricted-properties': [
    'error',
    ...['window', 'globalThis', 'self'].flatMap((object) =>
      armazenamentos.map((property) => ({ object, property, message: mensagemArmazenamento })),
    ),
  ],
};

const mvvm = [
  // Vale para todo o src; as camadas abaixo repetem a trava do Zod porque substituem estas regras.
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['**/*.test.{ts,tsx}'],
    rules: semImportar([zodDireto]),
  },
  camada('models', {
    proibidos: [
      camadas('repositories', 'viewmodels', 'views', 'app', 'styles'),
      pacotes('react', 'react-dom', 'react-router', 'dexie'),
    ],
    mensagem: 'Model não importa nada da aplicação.',
  }),
  camada('repositories', {
    proibidos: [
      camadas('viewmodels', 'views', 'app', 'styles'),
      pacotes('react', 'react-dom', 'react-router'),
    ],
    mensagem: 'Repositório só conhece models e o banco.',
  }),
  camada('viewmodels', {
    proibidos: [camadas('views', 'app', 'styles'), pacotes('dexie', 'react-dom')],
    mensagem: 'ViewModel não importa view nem acessa o banco direto.',
    sintaxe: [
      { selector: 'JSXElement, JSXFragment', message: 'ViewModel não renderiza: sem JSX.' },
    ],
  }),
  // A view pode importar models (tipos e constantes); dados e ações vêm do viewmodel.
  camada('views', {
    proibidos: [camadas('repositories', 'app'), pacotes('dexie')],
    mensagem: 'View não acessa repositório, banco nem store: use o viewmodel.',
  }),
  { files: ['src/{models,viewmodels,views,app}/**/*.{ts,tsx}'], rules: semArmazenamentoDireto },
];

export default defineConfig(
  globalIgnores(['docs', 'e2e/.sessao', 'dist', 'coverage', 'playwright-report', 'test-results']),
  js.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    extends: [tseslint.configs.strictTypeChecked, tseslint.configs.stylisticTypeChecked],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    extends: [reactHooks.configs.flat.recommended],
    languageOptions: { globals: globals.browser },
  },
  { files: ['*.js', '{scripts,e2e}/**/*.mjs'], languageOptions: { globals: globals.node } },
  { rules: { eqeqeq: 'error', 'no-console': 'error', 'no-eval': 'error' } },
  // O servidor registra no log o que acontece.
  { files: ['servidor/**/*.ts'], rules: { 'no-console': 'off' } },
  {
    files: ['servidor/testes/**/*.ts'],
    rules: {
      '@typescript-eslint/no-floating-promises': 'off',
      '@typescript-eslint/no-non-null-assertion': 'off',
    },
  },
  mvvm,
  prettier,
);
