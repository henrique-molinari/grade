---
tipo: estado
status: ativo
resumo: "Situação dos módulos e pendências abertas em 2026-12-27."
tags: [estado]
criado: 2026-12-27
atualizado: 2026-12-27
---

# Estado (2026-12-27)

A base web do [[grade]] está na branch `development`: M0 (commits `41a89c9` a `157541e`) e M1 (commits `677a313`, `61ef24f` e `817018b`). Há banco local, modelos validados e repositórios, mas nenhuma tela de estudo usa ainda. O aplicativo não salva nada pela interface até o M2.

| Módulo | Conteúdo | Situação |
|---|---|---|
| M0 | Fundação e fim do Flutter | concluído, ver [[m0-fundacao]] |
| M1 | Persistência | concluído, ver [[m1-persistencia]] |
| M2 | Matérias | pendente |
| M3 | Kanban | pendente |
| M4 | Resumos em texto | pendente |
| M5 | Planner | pendente |
| M6 | Exercícios | pendente |
| M7 | Áudio | pendente |
| M8 | Qualidade e entrega | pendente |

## Pendências para os próximos módulos
- M2: exibir `invalidos` e a mensagem de `ErroPersistencia`; pedir `navigator.storage.persist()`; "Atualizar" em uma aba recarrega as outras e perderia o que não foi salvo (baixa). Restaurar no estado vazio o texto "Toque no + para começar." quando o botão existir.
- M2 ou M8: dar um caminho para apagar registro corrompido, hoje sem id na listagem (baixa).
- M4: gravar o rascunho antes de recarregar, ou avisar nas outras abas. Não há leitura reativa nos repositórios.
- M5: verificar sobreposição de blocos no planner.
- M7: acrescentar só `media-src blob:` à política de conteúdo; microfone só após clique; conferir os primeiros bytes do áudio e mostrar o espaço usado (baixa).
- M8: cabeçalhos `frame-ancestors`, `nosniff`, HSTS e `Permissions-Policy` e rota de retorno para `index.html` na hospedagem (baixa); importação pelos mesmos esquemas, com limite de tamanho; README, que ainda não existe na raiz.

Ver também [[decisoes]] e [[index]].
