---
tipo: referencia
status: ativo
resumo: "Bibliotecas do app e de desenvolvimento, com versão fixada e uso atual."
tags: [dependencias]
criado: 2026-12-27
atualizado: 2026-12-27
---

# Dependências

Versões fixadas no `package.json`; licenças em `docs/LICENCAS_TERCEIROS.md`. Exige Node 24.15.0 ou mais novo.

## No aplicativo
- React e react-dom 19.3.1, react-router 8.5.5.
- Dexie 4.4.7: banco local, usado em `src/repositories` desde o [[m1-persistencia]].
- Zod 4.6.7: validação dos modelos, usada em `src/models` e `src/repositories`. Importada direto só em `src/models/validacao.ts`.
- @dnd-kit/core 6.3.1, @dnd-kit/sortable 10.0.0 e @dnd-kit/utilities 3.2.2 (MIT): arraste do kanban ([[m3-kanban]]). A dependência transitiva @dnd-kit/accessibility 3.1.1 vem junto. Não instalam estilos nem scripts. Por ser o único caminho de arraste, depende de um só mantenedor no npm, sem versão nova em cerca de dois anos. Escolha em [[decisoes]].
- tslib 2.9.1: passou de dependência de desenvolvimento opcional para produção, por causa do @dnd-kit.
- Zustand 5.1.0: instalada, ainda sem uso em 2026-12-27.
- Workbox, via `vite-plugin-pwa`, no service worker.

## No desenvolvimento
Vite, TypeScript, ESLint, Prettier, Vitest, Testing Library, Playwright e sharp (geração de ícones em `scripts/gerar-icones.mjs`).

## Comandos
`npm run dev`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `npm run e2e`, `npm run icones`.

Relacionadas: [[decisoes]], [[arquitetura-mvvm]], [[m3-kanban]].
