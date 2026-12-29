---
tipo: modulo
status: concluido
resumo: "Cadastro, edição e exclusão de matérias na tela inicial, com a aba Kanban como primeira seção da matéria."
tags: [modulo, m2, materias]
criado: 2026-12-27
atualizado: 2026-12-27
---

# M2: Matérias

Caminho: `src/views/inicio`, `src/views/comum`, `src/views/materia`, `src/viewmodels/useMaterias.ts`, `useMateria.ts`, `useConsulta.ts`, `src/repositories/materias.ts`, `armazenamento.ts`, `src/app/rotas.tsx`, `src/app/materias.test.tsx`, `e2e/materias.spec.ts`. Verificado em 2026-12-27.

Commits na branch `development`: `d02f8f0` (cadastro de matérias, dividido com o [[m3-kanban]] no mesmo commit de funcionalidade) e `61aa6bf` (testes de matérias e kanban, incluindo os casos de erro do protótipo).

## Entregue
- Tela inicial com a lista de matérias (`CartaoMateria`) e cadastro num diálogo (`FormularioMateria`). Cada matéria tem uma das 10 cores de `src/models/cores.ts`, escolhidas num seletor com nome acessível (`SeletorCor`).
- Editar e excluir matéria. A exclusão pede confirmação e remove tarefas, resumos, blocos, questões, tentativas e áudios numa só transação (RN-001, ver [[m1-persistencia]]).
- Registros corrompidos: a tela informa a quantidade (`RegistrosInvalidos`) e oferece apagá-los. A exclusão de matérias inválidas leva junto tudo que é delas.
- Erros de leitura e de gravação aparecem só com a mensagem de `ErroPersistencia`, nunca com a causa original.
- `navigator.storage.persist()` é pedido depois da primeira matéria gravada, sem bloquear o uso se o navegador recusar.
- Título da página com o nome da matéria.
- Estado vazio: "Crie a primeira para começar." com o botão "Nova matéria" (ver [[decisoes]]).
- Rota `/materias/:materiaId`, com `MateriaView` e a aba Kanban. Ver [[arquitetura-mvvm]] para a tabela de rotas.

## Como lê e grava
`useConsulta` lê ao montar e relê depois de cada gravação. Uma leitura antiga que termina depois da nova é descartada. Enquanto a leitura não chega, dados e erro ficam vazios. `useMaterias` e `useMateria` usam esse hook; `useMateria` devolve `null` quando a matéria não existe.

## Verificado (2026-12-27)
- Testes: 172 passaram (Vitest). Ponta a ponta: 16 passaram, no Chromium, em desktop claro e celular escuro a 360 px.
- Lint e formatação, tipos e build sem erro. `npm audit`: 0 vulnerabilidades.

## Revisões
- Conformidade: aprovada com ajustes. O texto do estado vazio foi registrado como decisão; a ordenação do kanban foi corrigida no [[m3-kanban]].
- Segurança: nenhuma crítica, alta ou média. Duas baixas:
  1. "Apagar corrompidos" pode remover dado bom: uma matéria gravada por versão mais nova, com campo a mais, falha no esquema estrito e sai com as tarefas. O diálogo não diz quantos itens vão junto. Fechado em M8: o diálogo informa a quantidade e oferece exportar antes ([[m8-entrega]]).
  2. Movimento do kanban gravava sem passar pelo esquema. Corrigido no [[m3-kanban]].

## Achados abertos
- "Atualizar" em uma aba recarrega as outras e pode descartar o que não foi enviado (baixa). Os formulários gravam só ao enviar; o risco relevante é o editor de resumos, a tratar no M4.

## Não verificado
- Resultado de `persist()` em navegador real, e o comportamento em Firefox e Safari.
- Leitor de tela real (NVDA, TalkBack).
- Ponta a ponta roda só no Chromium.

Relacionadas: [[grade]], [[m1-persistencia]], [[m3-kanban]], [[arquitetura-mvvm]], [[decisoes]], [[estado]].
