---
tipo: modulo
status: concluido
resumo: "Banco local no navegador, modelos validados, repositórios e exclusão em cascata numa transação."
tags: [modulo, m1, persistencia]
criado: 2026-12-27
atualizado: 2026-12-27
---

# M1: Persistência

Caminho: `src/models`, `src/repositories`, `e2e/persistencia.spec.ts`. Verificado em 2026-12-27.

Commits na branch `development`: `677a313` (modelos, repositórios e banco local), `61ef24f` (testes de modelos, repositórios e persistência no navegador) e `817018b` (o script de testes roda com a letra da unidade em minúsculo no Windows).

## Entregue
- Banco local com Dexie em `src/repositories/banco.ts`: esquema versão 1 com sete tabelas (`materias`, `tarefas`, `resumos`, `blocos`, `questoes`, `tentativas`, `audios`). Toda tabela de itens tem índice por `materiaId`.
- Modelos com Zod em `src/models`: matéria, tarefa, resumo, bloco do planner, questão, tentativa e áudio. Os tamanhos máximos ficam em `LIMITES` (`src/models/validacao.ts`).
- Um repositório por tabela. Leitura e gravação passam pelos esquemas. Erros são nomeados em `ErroPersistencia` (cota, indisponível, dado inválido, não encontrado, matéria inexistente, desconhecido).
- Excluir a matéria remove tarefas, resumos, blocos, questões, tentativas e áudios numa só transação (RN-001).
- Ordem das tarefas em funções puras (`ordemNoFim`, `moverTarefa`), com RN-002 e RN-003.
- Regras de negócio RN-001 a RN-008 em `docs/regras-de-negocio.md`, cada uma com o ponto do código que a aplica.

## Verificado (2026-12-27)
- Lint, formato e tipos sem erro.
- Testes: 7 arquivos, 150 testes passaram.
- Build de produção sem erro.
- Ponta a ponta no Chromium, desktop claro e celular escuro: 10 de 10 passaram. O fluxo grava matéria, tarefa e áudio, recarrega, relê, exclui em cascata, recarrega e confere que está vazio, sob a política de conteúdo do build.
- Mutações, desfeitas depois: sem a transação, o teste de atomicidade falha; com `jitless` desligado, o ponta a ponta falha por violação de `script-src`.
- Sonda de revisão com 854 registros malformados nos sete esquemas: nenhum lançou exceção; os aceitos são valores válidos.

## Decisões de dados
Status do kanban: `aFazer`, `fazendo`, `revisar`, `feito`. Ver [[decisoes]].

## Revisões
- Conformidade: aprovada com ajustes. Os quatro ajustes foram aplicados: status mantidos, ordem movida para função pura com teste, RN-001 a RN-008 registradas, e a trava do Zod cobre todo `src` fora de testes.
- Segurança: nenhuma crítica, alta ou média. Três baixas, listadas abaixo.

## Achados abertos (baixa)
- Registro corrompido não tem caminho de exclusão pela pessoa: `listar()` só informa a quantidade de inválidos, sem id. Alvo: M2 ou M8.
- O formato do áudio confere o tipo declarado, não os primeiros bytes. Alvo: M7 e M8.
- Não há `navigator.storage.persist()` nem teto somado para os áudios. Alvo: M2 e M7.

## Não verificado
- Cota cheia e IndexedDB indisponível: simulados em teste, não em navegador real.
- Firefox e Safari: o ponta a ponta roda só no Chromium.
- A interface ainda não usa os repositórios; a prova pela tela fica no M2.

## Para os próximos módulos
- M2: exibir `invalidos` e a mensagem de `ErroPersistencia`; nunca exibir a causa original.
- Não há atualização entre abas: nenhum repositório expõe leitura reativa.
- M5: a sobreposição de blocos no planner não é verificada.
- M8: a importação passa pelos mesmos esquemas, com limite de tamanho do arquivo e da quantidade de registros antes do `JSON.parse`, numa só transação.

Relacionadas: [[grade]], [[arquitetura-mvvm]], [[contratos]], [[decisoes]], [[dependencias]], [[estado]].
