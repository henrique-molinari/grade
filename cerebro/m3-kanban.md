---
tipo: modulo
status: concluido
resumo: "Quadro kanban por matéria, com criar, editar, excluir, mover por arraste ou por controles e ordem gravada."
tags: [modulo, m3, kanban]
criado: 2026-12-27
atualizado: 2026-12-27
---

# M3: Kanban

Caminho: `src/views/kanban`, `src/viewmodels/useKanban.ts`, `destinoDoArraste.ts`, `src/models/tarefa.ts`, `src/repositories/tarefas.ts`, `itensDaMateria.ts`, `src/app/kanban.test.tsx`, `src/viewmodels/destinoDoArraste.test.ts`, `e2e/materias.spec.ts`. Verificado em 2026-12-27.

Commits na branch `development`: `d02f8f0` (quadro kanban, dividido com o [[m2-materias]] no mesmo commit) e `61aa6bf` (testes de kanban e de arraste).

## Entregue
- Quatro colunas, na ordem `aFazer`, `fazendo`, `revisar`, `feito`, com rótulos em `ROTULO_STATUS`. Os nomes dos status vêm de [[decisoes]] (M1).
- Criar tarefa (título e prazo opcional), editar título e prazo, excluir com confirmação.
- Arrastar com `@dnd-kit` pelo ponteiro (distância de 4 px para começar) e pelo teclado. Com o ponteiro, a colisão usa o que está sob ele e, se nada estiver, a coluna mais próxima. Isso permite soltar em coluna vazia.
- Alternativa sem arraste: seletor de coluna, subir e descer, com o foco mantido no cartão depois do movimento.
- Anúncios em português para leitor de tela (`anuncios.ts`) e um aviso com a posição final após cada movimento.
- Ordem: cálculo em funções puras de `src/models/tarefa.ts` (`ordemNoFim`, `moverTarefa`, `compararTarefas`, com desempate por id). O repositório só lê, grava e renumera dentro de uma transação (RN-002 e RN-003).
- Enquanto a gravação não termina, `useKanban` mostra a posição escolhida (`emGravacao`), para o cartão não voltar ao lugar antigo.
- Tarefas corrompidas: aviso com a quantidade e exclusão pelo `excluirInvalidas` de `tarefas`.

## Contratos de gravação
- `repositorioTarefas.mover` valida cada tarefa com `esquemaTarefa` antes do `bulkPut`. Antes, o status recebido seguia direto ao banco; a correção veio da revisão de segurança.

## Verificado (2026-12-27)
- Testes: 172 passaram. Ponta a ponta: 16 passaram, no Chromium, em desktop claro e celular escuro, junto com o [[m2-materias]].
- Lint e formatação, tipos e build sem erro.

## Revisões
- Conformidade: aprovada com ajustes. Aplicados: `useKanban` ordena com `compararTarefas` (desempate por id); o diálogo de corrompidos informa a quantidade.
- Segurança: nenhuma crítica, alta ou média. A baixa sobre o movimento sem esquema foi corrigida.

## Achados abertos
- Dois movimentos seguidos (baixa): o fim do primeiro podia limpar a posição do segundo. Corrigido em `1ef983e` (`useKanban`), com o ponta a ponta de arraste repetido 80 de 80 vezes. Falta teste que reproduza o caso isoladamente.

## Não verificado
- Arraste por toque em aparelho real: o ponta a ponta usa mouse, inclusive no perfil de celular.
- Leitor de tela real, Safari e Firefox.

Relacionadas: [[grade]], [[m2-materias]], [[dependencias]], [[arquitetura-mvvm]], [[decisoes]], [[estado]].
