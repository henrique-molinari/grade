---
tipo: referencia
status: ativo
resumo: "Bibliotecas do app e de desenvolvimento, com versão fixada."
tags: [dependencias]
criado: 2026-12-27
atualizado: 2026-12-27
---

# Dependências

Versões fixadas no `package.json`; licenças em `docs/LICENCAS_TERCEIROS.md`. Exige Node 24.15.0 ou mais novo.

## No aplicativo
- React e react-dom 19.3.1, react-router 8.5.5.
- Dexie 4.4.7 (banco local), Zod 4.6.7 (validação) e Zustand 5.1.0 (estado): instaladas, ainda sem uso em 2026-12-27.
- Workbox, via `vite-plugin-pwa`, no service worker.

## No desenvolvimento
Vite, TypeScript, ESLint, Prettier, Vitest, Testing Library, Playwright e sharp (geração de ícones em `scripts/gerar-icones.mjs`).

## Comandos
`npm run dev`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `npm run e2e`, `npm run icones`.

Relacionadas: [[decisoes]], [[arquitetura-mvvm]].
