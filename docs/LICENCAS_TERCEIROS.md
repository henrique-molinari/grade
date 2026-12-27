# Licenças de terceiros

Dependências diretas, com versão fixada. Fonte: `package-lock.json` (2026-12-27).

## Fazem parte do aplicativo

| Pacote | Versão | Licença |
|---|---|---|
| @dnd-kit/core | 6.3.1 | MIT |
| @dnd-kit/sortable | 10.0.0 | MIT |
| @dnd-kit/utilities | 3.2.2 | MIT |
| dexie | 4.4.7 | Apache-2.0 |
| react | 19.3.1 | MIT |
| react-dom | 19.3.1 | MIT |
| react-router | 8.5.5 | MIT |
| zod | 4.6.7 | MIT |
| zustand | 5.1.0 | MIT |

O build também inclui código do Workbox (MIT) no service worker e do scheduler (MIT), usado pelo react-dom.

## Só em desenvolvimento e testes

| Pacote | Versão | Licença |
|---|---|---|
| @eslint/js | 10.0.1 | MIT |
| @playwright/test | 1.66.1 | Apache-2.0 |
| @testing-library/dom | 10.4.2 | MIT |
| @testing-library/jest-dom | 8.0.0 | MIT |
| @testing-library/react | 16.3.3 | MIT |
| @testing-library/user-event | 14.6.15 | MIT |
| @types/node | 24.19.5 | MIT |
| @types/react | 19.3.4 | MIT |
| @types/react-dom | 19.3.0 | MIT |
| @vitejs/plugin-react | 6.3.1 | MIT |
| @vitest/coverage-v8 | 5.1.2 | MIT |
| eslint | 10.17.0 | MIT |
| eslint-config-prettier | 10.2.0 | MIT |
| eslint-plugin-react-hooks | 7.1.1 | MIT |
| fake-indexeddb | 6.2.9 | Apache-2.0 |
| globals | 17.15.0 | MIT |
| jsdom | 31.3.0 | MIT |
| prettier | 3.10.3 | MIT |
| sharp | 0.35.6 | Apache-2.0 |
| typescript | 6.0.3 | Apache-2.0 |
| typescript-eslint | 8.76.0 | MIT |
| vite | 8.4.4 | MIT |
| vite-plugin-pwa | 2.0.0 | MIT |
| vitest | 5.1.2 | MIT |
| workbox-window | 7.4.1 | MIT |

## Dependências transitivas

Total no lockfile, contando as variantes opcionais por sistema operacional:

| Licença | Pacotes |
|---|---|
| MIT | 481 |
| Apache-2.0 | 40 |
| ISC | 16 |
| MPL-2.0 | 12 |
| LGPL-3.0-or-later | 10 |
| BSD-2-Clause | 10 |
| BSD-3-Clause | 7 |
| BlueOak-1.0.0 | 6 |
| Apache-2.0 AND LGPL-3.0-or-later | 3 |
| Apache-2.0 AND LGPL-3.0-or-later AND MIT | 1 |
| CC-BY-4.0 | 1 |
| 0BSD | 1 |
| (MIT OR CC0-1.0) | 1 |

- LGPL-3.0: binários da libvips usados pelo sharp para gerar os ícones. Não vão para o aplicativo.
- MPL-2.0: ferramentas de build e teste. Não vão para o aplicativo.
- Nenhuma dependência usa GPL ou AGPL.
