---
tipo: projeto
status: ativo
resumo: "Planner de estudos web que reúne matérias, tarefas e materiais."
tags: [projeto]
criado: 2026-12-27
atualizado: 2026-12-27
---

# Grade

Planner de estudos que reúne matérias, tarefas e materiais num lugar só, contra a procrastinação e a desorganização. É a reconstrução web, em TypeScript e React, de um protótipo em Flutter preservado na tag `legado-flutter`.

## Previsto
Planner por matéria, kanban, resumos em texto e áudio, exercícios de múltipla escolha, funcionamento offline com dados locais, visual preto e branco com 10 cores para as matérias.

## Como é
- Roda inteiro no navegador, sem servidor, conta de usuário ou telemetria. Os dados ficam no próprio aparelho, no IndexedDB, pelo banco local do M1, e as telas de matérias, kanban, resumos, áudios, planner e exercícios gravam nele.
- Resumos em áudio pelo microfone do aparelho (50 MB e 4 h por áudio, 200 MB no total) e cópia de todos os dados em um arquivo JSON ([[m7-audio]], [[m8-entrega]]).
- Instalável e disponível offline depois da primeira visita.
- Identidade visual a partir dos logos em `assets/logos/` (preto e branco); os originais estão cortados no topo e foram usados como estão.
- Licença proprietária (`LICENSE`); falhas de segurança são reportadas conforme `SECURITY.md`.
- Repositório: <https://github.com/henrique-molinari/grade>.

Relacionadas: [[arquitetura-mvvm]], [[glossario]], [[estado]].
