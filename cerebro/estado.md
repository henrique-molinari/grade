---
tipo: estado
status: ativo
resumo: "Situação dos módulos e pendências abertas em 2026-12-27."
tags: [estado]
criado: 2026-12-27
atualizado: 2026-12-27
---

# Estado (2026-12-27)

A base web do [[grade]] está na branch `development`: M0 (commits `41a89c9` a `157541e`), M1 (commits `677a313`, `61ef24f` e `817018b`), M2 e M3 (commits `d02f8f0` e `61aa6bf`). O aplicativo cadastra, edita e exclui matérias, e gerencia tarefas no kanban, com gravação no navegador. Resumos, planner e exercícios ainda não têm tela.

| Módulo | Conteúdo | Situação |
|---|---|---|
| M0 | Fundação e fim do Flutter | concluído, ver [[m0-fundacao]] |
| M1 | Persistência | concluído, ver [[m1-persistencia]] |
| M2 | Matérias | concluído, ver [[m2-materias]] |
| M3 | Kanban | concluído, ver [[m3-kanban]] |
| M4 | Resumos em texto | pendente |
| M5 | Planner | pendente |
| M6 | Exercícios | pendente |
| M7 | Áudio | pendente |
| M8 | Qualidade e entrega | pendente |

## Pendências para os próximos módulos
- M4: "Atualizar" em uma aba recarrega as outras e pode descartar o que não foi gravado (baixa). Gravar o rascunho ao ocultar a página, ou avisar nas outras abas. Não há leitura reativa nos repositórios.
- M4: a rota de resumos ainda não existe; `/materias/:materiaId/resumos` dá a página de não encontrada.
- M3: dois movimentos seguidos podem fazer o cartão voltar por um instante (baixa). Reproduzir com teste antes de corrigir.
- M5: verificar sobreposição de blocos no planner.
- M7: acrescentar só `media-src blob:` à política de conteúdo; microfone só após clique; conferir os primeiros bytes do áudio e mostrar o espaço usado (baixa). Teto somado dos áudios.
- M1 e demais tabelas: registro corrompido ainda sem caminho de exclusão em resumos, planner, questões, tentativas e áudios. Tratar no módulo de cada uma.
- M8: apagar corrompidos informando a quantidade de matérias e itens, com exportação antes (baixa, de [[m2-materias]]).
- M8: cabeçalhos `frame-ancestors`, `nosniff`, HSTS e `Permissions-Policy` e rota de retorno para `index.html` na hospedagem (baixa); importação pelos mesmos esquemas, com limite de tamanho.

## Não verificado em navegador real
- `navigator.storage.persist()`, leitor de tela real, toque em aparelho real e Firefox ou Safari. Ver a seção de cada módulo.

Ver também [[decisoes]], [[dependencias]] e [[index]].
