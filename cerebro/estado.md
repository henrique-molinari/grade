---
tipo: estado
status: ativo
resumo: "Situação dos módulos e pendências abertas em 2026-12-27."
tags: [estado]
criado: 2026-12-27
atualizado: 2026-12-27
---

# Estado (2026-12-27)

A base web do [[grade]] está na branch `development` (commits `41a89c9` a `157541e`). Nenhuma funcionalidade de estudo foi implementada ainda.

| Módulo | Conteúdo | Situação |
|---|---|---|
| M0 | Fundação e fim do Flutter | código commitado, ver [[m0-fundacao]] |
| M1 | Persistência | pendente |
| M2 | Matérias | pendente |
| M3 | Kanban | pendente |
| M4 | Resumos em texto | pendente |
| M5 | Planner | pendente |
| M6 | Exercícios | pendente |
| M7 | Áudio | pendente |
| M8 | Qualidade e entrega | pendente |

## Pendências para os próximos módulos
- M1: configurar `z.config({ jitless: true })`, porque a política de conteúdo bloqueia `new Function`; limitar tamanhos na leitura do banco e na importação.
- M2: "Atualizar" em uma aba recarrega as outras e perderia o que não foi salvo (baixa). Restaurar no estado vazio o texto "Toque no + para começar." quando o botão existir.
- M4: gravar o rascunho antes de recarregar, ou avisar nas outras abas.
- M7: acrescentar só `media-src blob:` à política de conteúdo; microfone só após clique.
- M8: cabeçalhos `frame-ancestors`, `nosniff`, HSTS e `Permissions-Policy` e rota de retorno para `index.html` na hospedagem (baixa); README, que ainda não existe na raiz.

Ver também [[decisoes]] e [[index]].
