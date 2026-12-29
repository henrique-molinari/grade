---
tipo: modulo
status: concluido
resumo: "Planner semanal por matéria, de domingo a sábado, com blocos de horário, aviso de sobreposição e tarefas com prazo."
tags: [modulo, m5, planner]
criado: 2026-12-27
atualizado: 2026-12-27
---

# M5: Planner

Caminho: `src/views/planner` (`PlannerView.tsx`, `FormularioBloco.tsx`), `src/viewmodels/usePlanner.ts`, `src/models/semana.ts`, `src/models/bloco.ts`, `src/repositories/blocos.ts`, `src/app/planner.test.tsx`, `src/models/semana.test.ts`, `bloco.test.ts`, `e2e/estudo.spec.ts`. Verificado em 2026-12-27.

Commits na branch `development`: `1ef983e` (funcionalidade, dividida com [[m4-resumos]] e [[m6-exercicios]]) e `688e681` (testes de semana, bloco e planner).

## Entregue
- Grade semanal de domingo a sábado (RN-010, em `semana.ts`). Em telas de 64 rem ou mais são colunas; abaixo disso, empilhadas. As linhas são alinhadas por hora.
- Blocos de horário: criar, editar e excluir. Horário `HH:MM` com validação de faixa e de fim depois do início (RN-007, em `bloco.ts`).
- Aviso de sobreposição no formulário e no bloco (RN-009). É aviso, não impede salvar; encostar (um termina às 10:00 e outro começa às 10:00) não conta.
- Tarefas com prazo aparecem no dia do prazo, dentro da semana exibida. A data é local, em texto `AAAA-MM-DD`.
- Navegação entre semanas, com volta para a semana atual.

## Contratos
- `usePlanner(materiaId)`: devolve `blocos`, `tarefas`, `invalidos`, `dias`, `hoje`, `semanaAtual`, `sobrepoe(horario, id?)`, `criar`, `editar`, `excluir`, `apagarInvalidos` e a navegação entre semanas.
- `repositorioBlocos`: `listar`, `criar`, `atualizar`, `excluir`, `excluirInvalidos` (pela base de `itensDaMateria`, RN-004).
- `src/models/semana.ts`: `diaLocal`, `somarDias`, `diasDaSemana` (RN-010), `dataCurta` (DD/MM/AAAA) e `DIAS_SEMANA`.

## Verificado (2026-12-27)
- Testes: 207 passaram, com `planner.test.tsx`, `semana.test.ts` e `bloco.test.ts` (testes de regra no arquivo da própria regra).
- Ponta a ponta: 22 passaram, com horários em 360 px, sobreposição, prazo e persistência após recarga.
- Lint, tipos e build sem erro.

## Revisões
- Conformidade: aprovada com ajustes. Aplicados: regra de sobreposição e de fim movidas para o model; testes de regra em `bloco.test.ts` e `questao.test.ts`. Pendente como sugestão: parte das derivações (linhas por hora, blocos e prazos do dia) ainda é calculada na view.
- Segurança: sem achado de crítica, alta ou média. Entrada de horário validada por expressão fixa, sem risco de travamento por entrada longa.

## Achados abertos
- Baixa, informativa: o dia de "hoje" é calculado ao desenhar a tela. Uma página aberta na virada do dia só atualiza na próxima interação.
- Sugestão: mover para o viewmodel as derivações de exibição da `PlannerView`.

## Não verificado
- Leitor de tela real; Safari e Firefox, principalmente o campo `type="time"`.

Relacionadas: [[grade]], [[contratos]], [[arquitetura-mvvm]], [[m1-persistencia]], [[m3-kanban]].
