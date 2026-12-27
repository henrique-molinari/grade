---
tipo: contrato
status: ativo
resumo: "Rotas, viewmodels e funções existentes; dados ainda por implementar."
tags: [contrato]
criado: 2026-12-27
atualizado: 2026-12-27
---

# Contratos

## Rotas (`src/app/rotas.tsx`)
- `/`: início, hoje só o estado vazio.
- `/materias/:materiaId`: redireciona para `kanban`.
- `/materias/:materiaId/{planner,kanban,resumos,exercicios}`: mostram "Matéria não encontrada." até existir cadastro.
- Qualquer outra: página não encontrada. Erros de tela caem em `ErroInesperadoView`.

## ViewModels
- `useAtualizacaoApp()`: devolve `haVersaoNova`, `atualizar()` e `adiar()`.
- `useTituloPagina(titulo?)`: título `<titulo> | Grade`, ou `Grade`.

## Cores (`src/models/cores.ts`)
- `CORES_MATERIA`: 10 pares `{ nome, hex }`; a primeira é a padrão.
- `contraste(a, b)`: razão WCAG entre cores `#RRGGBB`.
- `corDoTextoSobre(fundo)`: `#000000` ou `#FFFFFF`.

## Dados do protótipo (ainda não implementados na web)
- `Materia { id, nome, colorValue }`
- `Tarefa { id, materiaId, titulo, status }`, com `status` em `aFazer`, `estudando`, `revisar`, `concluido` (padrão `aFazer`)
- `Nota { materiaId, conteudo }`, uma por matéria

Termos em [[glossario]]; camadas em [[arquitetura-mvvm]].
