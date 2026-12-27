---
tipo: contrato
status: ativo
resumo: "Rotas, viewmodels, modelos, repositórios e cores existentes em 2026-12-27, depois de M4 a M6."
tags: [contrato]
criado: 2026-12-27
atualizado: 2026-12-27
---

# Contratos

## Rotas (`src/app/rotas.tsx`)
- `/`: `InicioView`, lista e cadastro de matérias.
- `/materias/:materiaId`: `MateriaView`. Sem aba, redireciona para `kanban`.
- `/materias/:materiaId/{planner,kanban,resumos,audios,exercicios}`: abas. Cada uma é carregada sob demanda (`lazy`), com "Carregando…" enquanto o pacote chega. Ver [[arquitetura-mvvm]].
- `/dados`: `DadosView`, exportar e importar tudo em JSON ([[m8-entrega]]).
- Qualquer outra: `PaginaNaoEncontradaView`. Erros de tela caem em `ErroInesperadoView`.

## ViewModels (`src/viewmodels`)
- `useConsulta(consulta)`: base de leitura e gravação; devolve `dados`, `erro`, `falha`, `gravar` e `agir`.
- `useMaterias()` e `useMateria(id)`: lista, cadastro, edição, exclusão e apagar corrompidas; `useMateria` devolve `null` se a matéria não existe.
- `useKanban(materiaId)`: tarefas, criar, editar, excluir, mover e apagar corrompidas ([[m3-kanban]]).
- `destinoDoArraste`: função pura que calcula coluna e posição do arraste.
- `useResumos(materiaId)`: `resumos`, `invalidos`, `criar(titulo, aoCriar)`, `renomear`, `excluir`, `guardarCopia(id, titulo)`, `apagarInvalidos` ([[m4-resumos]]).
- `useEditorResumo(id)`: `rascunho` (`texto`, `estado`, `erro`), `erroAoAbrir`, `escrever(texto)` e `salvarAgora()`.
- `rascunhos.ts` (fora da árvore de componentes): `Rascunho { texto, estado: 'salvo' | 'pendente' | 'salvando' | 'erro' | 'conflito', erro }`; `assinar`, `lerRascunho`, `iniciar`, `escrever`, `descartar`, `salvar`, `separarCopia`, `abrirTela`, `fecharTela`.
- `usePlanner(materiaId)`: `blocos`, `tarefas`, `invalidos`, `dias` (domingo a sábado), `hoje`, `semanaAtual`, navegação entre semanas, `sobrepoe(horario, id?)`, `criar`, `editar`, `excluir`, `apagarInvalidos` ([[m5-planner]]).
- `useExercicios(materiaId)`: `questoes`, `tentativas`, `questoesInvalidas`, `tentativasInvalidas`, `pratica`, `incompleta`, `praticar`, `responder`, `corrigir`, `encerrar`, `criar`, `editar`, `excluir`, `apagarQuestoesInvalidas`, `apagarTentativasInvalidas` ([[m6-exercicios]]).
- `iniciarGravacao(materiaId)`, `pararGravacao()`, `sairDaGravacao()`, `salvarDeNovo()`, `descartarGravacao()`; estado com `lerGravador()`, `assinarGravador` e `assinarSalvos` (`gravador.ts`, [[m7-audio]]).
- `useAudios(materiaId)`: lista, renomear e excluir áudios ([[m7-audio]]).
- `useCopia()`: análise e importação da cópia de dados ([[m8-entrega]]).
- `useTituloPagina(titulo?)`: título `<titulo> | Grade`, ou `Grade`.
- `useAtualizacaoApp()`: devolve `haVersaoNova`, `atualizar()` e `adiar()`.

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
- `Resumo { id, materiaId, titulo (até 200), texto (até 200.000), atualizadoEm }` (RN-012).
- `RascunhoLocal { resumoId, texto, base, enviado }`, cópia de `localStorage`; `mudouPorFora(gravado, edicao)` (RN-012) em `rascunho.ts`.
- `Bloco { id, materiaId, diaSemana (0 a 6), inicio, fim }`: horários `HH:MM`; `terminaDepois` (RN-007); `seSobrepoem(a, b)` (RN-009); tipo `Horario`.
- `src/models/semana.ts`: `DIAS_SEMANA`, `diaLocal`, `somarDias`, `diasDaSemana` (RN-010), `dataCurta` (DD/MM/AAAA).
- `Questao { id, materiaId, enunciado (até 2.000), alternativas (2 a 5, sem repetição), correta }`: `correta` é a posição da alternativa certa (RN-005, RN-006).
- `acertou(questao, respostas)` e `contarAcertos(questoes, respostas)` em `questao.ts` (RN-011); tipos `Respostas`.
- `Tentativa { id, materiaId, realizadaEm, total (até 1.000), acertos }`: `acertos` não passa de `total` (RN-008).
- `Audio { id, materiaId, nome, blob, mime, duracao, tamanho }`: formatos fechados (webm, ogg, mp4, mpeg, aac, wav, m4a); até 50 MB e 4 h. `conteudoConfere` exige o formato pelos primeiros bytes (RN-013); `passaDoTeto` e `espacoParaGravar` aplicam o teto somado de 200 MB (RN-014).
- Limites em `LIMITES` (`src/models/validacao.ts`). `z` é importado só dali.

## Repositórios (`src/repositories`)
- `repositorioMaterias`: `listar()` devolve `{ itens, invalidos }`; `obter`, `criar`, `atualizar`, `excluir` (RN-001, cascata numa transação).
- `repositorioTarefas`: `listar`, `criar` (RN-002), `atualizar` (título e prazo), `mover(id, status, posicao)` (RN-003), `excluir`, `excluirInvalidas`.
- `repositorioResumos`: `listar(materiaId)`, `criar`, `atualizar`, `excluir`, `excluirInvalidos`, e `salvarTexto(id, { texto, base })`, que devolve `null` quando outra aba mudou o texto (RN-012).
- `repositorioRascunhos` (`rascunhosLocais.ts`): cópia síncrona em `localStorage`; `guardar`, `retirar`, `remover`, `removerDoResumo`. Chave `grade:rascunho:<resumoId>:<copia>`.
- `repositorioBlocos`, `repositorioQuestoes`: pela base comum `itensDaMateria` (`listar`, `obter`, `criar`, `atualizar`, `excluir`, `excluirInvalidos`). `criar` confere a matéria na mesma transação (RN-004).
- `repositorioTentativas`: `listar(materiaId)` (da mais recente para a mais antiga), `registrar(dados, agora?)`, `excluirInvalidas`.
- `repositorioAudios`: `listar`, `criar` (confere o conteúdo antes da transação; teto dentro dela), `renomear`, `excluir`, `excluirInvalidos`, `usoTotal`.
- `repositorioCopia` (`copia.ts`): `exportar(agora?)` devolve `{ arquivo, naoReconhecidos }`; `ler(arquivo)` devolve `CopiaLida`; `contarExistentes`; `importar(copia, { substituir })` numa transação (RN-015). Exportar e ler recusam cópia acima de `LIMITES.bytesCopia` ou de 100.000 registros por tipo.
- `pedirPersistencia()` (`armazenamento.ts`): pede armazenamento persistente; chamada ao cadastrar matéria.
- Erros: `ErroPersistencia` com código (`cota`, `indisponivel`, `dadoInvalido`, `naoEncontrado`, `materiaInexistente`, `desconhecido`).

Termos em [[glossario]]; camadas em [[arquitetura-mvvm]]; persistência em [[m1-persistencia]]; decisões de M4 a M8 em [[decisoes]]; áudio em [[m7-audio]]; cópia em [[m8-entrega]].
