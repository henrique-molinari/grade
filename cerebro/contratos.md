---
tipo: contrato
status: ativo
resumo: "Rotas, viewmodels, modelos, repositórios e cores existentes em 2026-12-27."
tags: [contrato]
criado: 2026-12-27
atualizado: 2026-12-27
---

# Contratos

## Rotas (`src/app/rotas.tsx`)
- `/`: início, hoje só o estado vazio.
- `/materias/:materiaId`: redireciona para `kanban`.
- `/materias/:materiaId/{planner,kanban,resumos,exercicios}`: mostram "Matéria não encontrada." até existir cadastro na interface.
- Qualquer outra: página não encontrada. Erros de tela caem em `ErroInesperadoView`.

## ViewModels
- `useAtualizacaoApp()`: devolve `haVersaoNova`, `atualizar()` e `adiar()`.
- `useTituloPagina(titulo?)`: título `<titulo> | Grade`, ou `Grade`.

## Cores (`src/models/cores.ts`)
- `CORES_MATERIA`: 10 pares `{ nome, hex }`; a primeira é a padrão.
- `contraste(a, b)`: razão WCAG entre cores `#RRGGBB`.
- `corDoTextoSobre(fundo)`: `#000000` ou `#FFFFFF`.

## Modelos (`src/models`, esquemas Zod)
- `Materia { id, nome (até 80), cor }`: `cor` é um dos 10 hex de `CORES_MATERIA`.
- `Tarefa { id, materiaId, titulo (até 200), status, ordem, prazo }`
  - `status`: `aFazer`, `fazendo`, `revisar` ou `feito` (`STATUS_TAREFA`).
  - `ordem`: posição na coluna, pode ter lacunas. `prazo`: `AAAA-MM-DD` ou `null`.
  - Funções: `compararTarefas`, `ordemNoFim` (RN-002), `moverTarefa` (RN-003).
- `Resumo { id, materiaId, titulo (até 200), texto (até 200.000) }`
- `Bloco { id, materiaId, diaSemana (0 a 6), inicio, fim }`: horários `HH:MM`; `fim` depois de `inicio` (RN-007).
- `Questao { id, materiaId, enunciado (até 2.000), alternativas (2 a 5, sem repetição), correta }`: `correta` é a posição da alternativa certa (RN-005, RN-006).
- `Tentativa { id, materiaId, realizadaEm, total (até 1.000), acertos }`: `acertos` não passa de `total` (RN-008).
- `Audio { id, materiaId, nome, blob, mime, duracao, tamanho }`: formatos fechados (webm, ogg, mp4, mpeg, aac, wav, m4a); até 50 MB e 4 h.
- Limites em `LIMITES` (`src/models/validacao.ts`). `z` é importado só dali.

## Repositórios (`src/repositories`)
- `repositorioMaterias`: `listar()` devolve `{ itens, invalidos }`; `obter`, `criar`, `atualizar`, `excluir` (RN-001, cascata numa transação).
- `repositorioTarefas`: `listar`, `criar` (RN-002), `atualizar` (título e prazo), `mover(id, status, posicao)` (RN-003), `excluir`.
- `repositorioResumos`, `repositorioBlocos`, `repositorioQuestoes`: `listar(materiaId)`, `criar`, `atualizar`, `excluir`. Criar confere a matéria na mesma transação (RN-004).
- `repositorioTentativas`: `listar(materiaId)`, `registrar(dados)`.
- `repositorioAudios`: `listar`, `criar`, `renomear`, `excluir`.
- Erros: `ErroPersistencia` com código (`cota`, `indisponivel`, `dadoInvalido`, `naoEncontrado`, `materiaInexistente`, `desconhecido`).

Termos em [[glossario]]; camadas em [[arquitetura-mvvm]]; persistência em [[m1-persistencia]].
