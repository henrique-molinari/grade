---
tipo: arquitetura
status: ativo
resumo: "Camadas MVVM em pastas, com as fronteiras conferidas pelo lint, e as rotas, abas e viewmodels de 2026-12-27."
tags: [arquitetura, mvvm]
criado: 2026-12-27
atualizado: 2026-12-27
---

# Arquitetura MVVM

O código do [[grade]] é separado em pastas por camada, e o lint (`eslint.config.js`) barra os atalhos entre elas. Os casos estão em `testes/arquitetura.test.ts`.

| Pasta em `src/` | Papel | Não pode |
|---|---|---|
| `models` | tipos, constantes e regras puras | importar outra camada, React ou Dexie; importar `zod` direto |
| `repositories` | persistência no banco local e no `localStorage` da cópia de rascunho | importar React, viewmodels ou views |
| `viewmodels` | estado e ações das telas | importar views, acessar o banco direto ou ter JSX |
| `views` | telas e componentes | importar repositórios ou Dexie |
| `app` | entrada e rotas | acessar armazenamento direto; importar `zod` direto |

Fluxo: view, viewmodel, repositório, models. A view pode importar models (tipos e constantes). `indexedDB`, `localStorage` e `sessionStorage` diretos são barrados em models, viewmodels, views e app. `import()` só com texto literal. Fora de testes, `zod` só é importado em `src/models/validacao.ts`.

## Rotas (2026-12-27)
Definidas em `src/app/rotas.tsx`.

| Caminho | Tela | Observação |
|---|---|---|
| `/` | `InicioView` | lista e cadastro de matérias ([[m2-materias]]) |
| `/materias/:materiaId` | `MateriaView` | cabeçalho com o nome e as abas; sem aba, redireciona para `kanban` |
| `/materias/:materiaId/kanban` | `KanbanView` | quadro de tarefas ([[m3-kanban]]) |
| `/materias/:materiaId/resumos` | `ResumosView` | resumos em texto ([[m4-resumos]]) |
| `/materias/:materiaId/planner` | `PlannerView` | grade semanal ([[m5-planner]]) |
| `/materias/:materiaId/audios` | `AudiosView` | gravação e lista de áudios ([[m7-audio]]) |
| `/materias/:materiaId/exercicios` | `ExerciciosView` | questões e histórico ([[m6-exercicios]]) |
| `/dados` | `DadosView` | exportar e importar tudo em JSON ([[m8-entrega]]) |
| `*` | `PaginaNaoEncontradaView` | qualquer outro caminho |

## Abas sob demanda
As cinco abas são carregadas com `lazy`: cada uma vira um pacote à parte, baixado ao abrir e guardado pelo service worker para uso offline. Enquanto o pacote chega, aparece "Carregando…". Motivo em [[decisoes]].

## Viewmodels (2026-12-27)
- `useConsulta`: lê ao montar, relê após cada gravação e guarda a mensagem de erro. Base dos outros.
- `useMaterias` e `useMateria`: lista, cadastro, edição e exclusão; uma matéria (`null` se não existe).
- `useKanban`: tarefas da matéria; mantém a posição escolhida enquanto grava. `destinoDoArraste`: função pura do arraste.
- `useResumos`, `useEditorResumo` e `rascunhos.ts`: resumos e o texto em edição fora da tela, para sobreviver à troca de aba. A cópia síncrona fica no repositório `rascunhosLocais`.
- `usePlanner`: blocos e tarefas da semana exibida; navegação entre semanas.
- `useExercicios`: questões, histórico e a rodada de prática.
- `useAudios(materiaId)` e `gravador.ts`: gravação e lista de áudios. O estado do gravador é único no módulo e é lido por `lerGravador` ([[m7-audio]]).
- `useCopia`: exportar e importar a cópia de dados ([[m8-entrega]]).
- `useTituloPagina` e `useAtualizacaoApp`, de antes dos módulos de estudo.

As views usam só viewmodels e models. Os repositórios são chamados apenas pelos viewmodels.

## Outros pontos
- Política de conteúdo só no build (`vite.config.ts`), com `default-src 'none'`, apenas origem própria e `media-src blob:` para os áudios.
- Service worker guarda só os arquivos do build (inclusive os pacotes das abas); versão nova espera o aviso.
- Temas claro e escuro seguem o sistema (`src/styles/temas.css`).
- Pacotes separados para React e para os dados (`vite.config.ts`).

Motivos em [[decisoes]]; bibliotecas em [[dependencias]]; persistência em [[m1-persistencia]]; assinaturas em [[contratos]].
