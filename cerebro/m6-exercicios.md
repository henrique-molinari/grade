---
tipo: modulo
status: concluido
resumo: "Questões de múltipla escolha por matéria, com prática, correção por questão e histórico de tentativas gravado."
tags: [modulo, m6, exercicios]
criado: 2026-12-27
atualizado: 2026-12-27
---

# M6: Exercícios

Caminho: `src/views/exercicios` (`ExerciciosView.tsx`, `FormularioQuestao.tsx`, `PraticaQuestoes.tsx`), `src/viewmodels/useExercicios.ts`, `src/models/questao.ts`, `src/models/tentativa.ts`, `src/repositories/questoes.ts`, `tentativas.ts`, `src/app/exercicios.test.tsx`, `src/models/questao.test.ts`, `e2e/estudo.spec.ts`. Verificado em 2026-12-27.

Commits na branch `development`: `1ef983e` (funcionalidade, dividida com [[m4-resumos]] e [[m5-planner]]) e `688e681` (testes de exercícios, questão e tentativa).

## Entregue
- Cadastrar, editar e excluir questões: enunciado, de 2 a 5 alternativas diferentes (RN-006), exatamente uma correta (RN-005).
- Praticar com todas as questões da matéria. Não é possível corrigir com questão sem resposta.
- Correção por questão e resultado final com o total de acertos (RN-008, RN-011).
- Histórico de tentativas por matéria, da mais recente para a mais antiga. Cada tentativa é gravada no banco.
- Registros corrompidos de questões e tentativas podem ser apagados pela tela.

## Contratos
- `useExercicios(materiaId)`: devolve as questões, o histórico, a prática em curso e as ações de cadastro, correção e registro.
- `acertou(questao, respostas)` e `contarAcertos(questoes, respostas)` em `src/models/questao.ts`: uma só regra para a correção por questão e para o total (RN-011).
- `repositorioQuestoes`: `listar`, `criar`, `atualizar`, `excluir`, `excluirInvalidos` (RN-004).
- `repositorioTentativas`: `listar(materiaId)` (da mais recente), `registrar(dados, agora?)`, `excluirInvalidas`. Sai do banco junto com a matéria.
- `Tentativa { id, materiaId, realizadaEm, total (até 1.000), acertos }`; `acertos` não passa de `total`.

## Verificado (2026-12-27)
- Testes: 207 passaram, com `exercicios.test.tsx` e `questao.test.ts`.
- Ponta a ponta: 22 passaram, com cadastro, prática e histórico mantido após recarga.
- Lint, tipos e build sem erro.

## Revisões
- Conformidade: aprovada com ajustes. Aplicados: a regra da alternativa correta saiu da view (`acertou`) e os testes de regra ficaram no arquivo da regra. Pendente: a regra "todas respondidas" ainda está no viewmodel sem identificador de regra no registro de regras.
- Segurança: sem achado de crítica, alta ou média. Texto das questões sai só como conteúdo do React; limites de tamanho na tela e na gravação.

## Achados abertos
- Baixa: se gravar o resultado falha, a correção aparece com o erro, mas a rodada não pode ser gravada de novo.
- Baixa: "Apagar corrompidos" sem exportação prévia. Fechado em M8 ([[m8-entrega]]).
- Sugestão: dar identificador de regra a "todas respondidas" e levar a condição para o model.

## Não verificado
- Leitor de tela real; Safari e Firefox.

Relacionadas: [[grade]], [[contratos]], [[arquitetura-mvvm]], [[m1-persistencia]].
