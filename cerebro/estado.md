---
tipo: estado
status: ativo
resumo: "Situação dos módulos e pendências abertas em 2026-12-27, depois de resumos, planner e exercícios."
tags: [estado]
criado: 2026-12-27
atualizado: 2026-12-27
---

# Estado (2026-12-27)

A base web do [[grade]] está na branch `development`: M0 (commits `41a89c9` a `157541e`), M1 (commits `677a313`, `61ef24f` e `817018b`), M2 e M3 (commits `d02f8f0` e `61aa6bf`), M4, M5 e M6 (commits `1ef983e` e `688e681`). O aplicativo cadastra, edita e exclui matérias; gerencia tarefas no kanban; escreve resumos com salvamento automático; monta o planner semanal e cadastra e pratica exercícios. Tudo grava no navegador. Áudio e exportação ainda não existem.

| Módulo | Conteúdo | Situação |
|---|---|---|
| M0 | Fundação e fim do Flutter | concluído, ver [[m0-fundacao]] |
| M1 | Persistência | concluído, ver [[m1-persistencia]] |
| M2 | Matérias | concluído, ver [[m2-materias]] |
| M3 | Kanban | concluído, ver [[m3-kanban]] |
| M4 | Resumos em texto | concluído, ver [[m4-resumos]] |
| M5 | Planner | concluído, ver [[m5-planner]] |
| M6 | Exercícios | concluído, ver [[m6-exercicios]] |
| M7 | Áudio | pendente |
| M8 | Qualidade e entrega | pendente |

## Pendências para os próximos módulos
- M1 e demais tabelas: o registro corrompido já pode ser apagado em matérias, tarefas, resumos, blocos, questões e tentativas. Áudios ainda sem caminho de exclusão; tratar em M7.
- M7: acrescentar só `media-src blob:` à política de conteúdo; microfone só após clique; conferir os primeiros bytes do áudio e mostrar o espaço usado (baixa). Teto somado dos áudios.
- M8: "Apagar corrompidos" informando a quantidade e oferecendo exportação antes (baixa, de [[m2-materias]], [[m4-resumos]] e [[m6-exercicios]]).
- M8: cópias órfãs de rascunho em `localStorage` quando um registro corrompido sai ou quando um resumo sai junto com a matéria (baixa, de [[m4-resumos]]).
- M8: cabeçalhos `frame-ancestors`, `nosniff`, HSTS e `Permissions-Policy` e rota de retorno para `index.html` na hospedagem (baixa); importação pelos mesmos esquemas, com limite de tamanho.
- Planner: derivações de exibição ainda na view (sugestão de [[m5-planner]]); e o dia de hoje só atualiza na próxima interação (informativo).
- Exercícios: "todas respondidas" sem identificador de regra; falha ao gravar o resultado não permite regravar a rodada (baixa, de [[m6-exercicios]]).
- Kanban: o fim de uma gravação não desfaz mais o movimento seguinte (`useKanban`, commit `1ef983e`), com o ponta a ponta de arraste repetido 80 de 80 vezes; falta teste que reproduza o caso isoladamente (ver [[m3-kanban]]).

## Não verificado em navegador real
- `navigator.storage.persist()`, leitor de tela real, toque em aparelho real e Firefox ou Safari. Ver a seção de cada módulo.
- Gravação ao sair ou ocultar a página em Safari, iOS e celular real (`beforeunload` não é confiável nesses aparelhos).
- Conflito entre duas abas reproduzido à mão no navegador: coberto por teste automatizado.

Ver também [[decisoes]], [[contratos]], [[arquitetura-mvvm]], [[dependencias]] e [[index]].
