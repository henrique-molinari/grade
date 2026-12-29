---
tipo: projeto
status: ativo
resumo: "Planner de estudos web que reúne matérias, tarefas e materiais."
tags: [projeto]
criado: 2026-12-27
atualizado: 2026-12-28
---

# Grade

Planner de estudos que reúne matérias, tarefas e materiais num lugar só, contra a procrastinação e a desorganização. É a reconstrução web, em TypeScript e React, de um protótipo em Flutter preservado na tag `legado-flutter`.

## Previsto
Planner por matéria, kanban, resumos em texto e áudio, exercícios de múltipla escolha, funcionamento offline com dados locais, identidade a partir do logo preto e branco, com 10 cores para as matérias.

## Como é
- Roda no navegador. Matérias, tarefas, resumos, áudios e exercícios ficam no aparelho (IndexedDB), separados por conta; o servidor em `servidor/` guarda só as contas e as sessões. Não há telemetria.
- Tema claro e escuro, tela adaptada ao celular e quadro kanban personalizável.
- Resumos em áudio pelo microfone do aparelho (50 MB e 4 h por áudio, 200 MB no total) e cópia de todos os dados em um arquivo JSON ([[m7-audio]], [[m8-entrega]]).
- Instalável e disponível offline depois da primeira visita.
- Identidade visual a partir dos logos em `assets/logos/` (preto e branco). Os originais vinham cortados no topo; em 2026-12-28 as duas pontas foram desenhadas seguindo o traço, e os ícones foram gerados de novo com `npm run icones`.
- Licença proprietária (`LICENSE`); falhas de segurança são reportadas conforme `SECURITY.md`.
- Repositório: <https://github.com/henrique-molinari/grade>.

Relacionadas: [[arquitetura-mvvm]], [[glossario]], [[estado]].
