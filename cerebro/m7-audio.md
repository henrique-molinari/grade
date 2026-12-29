---
tipo: modulo
status: concluido
resumo: "Gravação, escuta e gestão de áudios por matéria, com limites de tamanho, de duração e de total, e microfone pedido só por clique."
tags: [modulo, m7, audio]
criado: 2026-12-27
atualizado: 2026-12-27
---

# M7: Áudio

Caminho: `src/views/audios` (`AudiosView.tsx`, `Audios.module.css`), `src/viewmodels/gravador.ts`, `useAudios.ts`, `src/models/audio.ts`, `src/repositories/audios.ts`, `src/repositories/armazenamento.ts`, `src/app/audios.test.tsx`, `src/models/audio.test.ts`, `e2e/audios-dados.spec.ts`. Verificado em 2026-12-27.

Commit na branch `development`: `52709d1` (funcionalidade, junto com o [[m8-entrega]]).

## Entregue
- Aba "Áudios" da matéria: gravar, ouvir, listar, renomear e excluir (com confirmação).
- O microfone só é pedido depois de um clique. Permissão negada, microfone ausente, ocupado ou sem suporte geram mensagem.
- A gravação para ao parar, ao sair da aba (o que foi gravado é salvo) e em caso de falha. Se a permissão chega depois da saída, o fluxo é solto sem gravar.
- Gravação que não consegue salvar fica em memória: pode tentar de novo ou descartar. Recarregar a página pede confirmação.
- Limites (RN-014): 50 MB e 4 h por áudio; 200 MB somados, com aviso a partir de 80%. Quando o total chega ao teto, a gravação nem começa.
- Formato conferido pelos primeiros bytes do arquivo, ao gravar e ao importar (RN-013). Tipos aceitos: webm, ogg, mp4, mpeg, aac, wav e m4a.
- Política de conteúdo: única abertura nova é `media-src blob:`.

## Contratos
- `gravador.ts`: `iniciarGravacao(materiaId)`, `pararGravacao()`, `sairDaGravacao()`, `salvarDeNovo()`, `descartarGravacao()`; estado lido por `lerGravador()`, com `assinarGravador` e `assinarSalvos`. O estado é único no módulo, não por tela.
- `useAudios(materiaId)`: lista, renomear e excluir os áudios da matéria.
- `repositorioAudios`: `listar`, `criar` (confere o conteúdo antes da transação; o teto somado é conferido dentro dela), `renomear`, `excluir`, `excluirInvalidos` e `usoTotal`.
- `src/models/audio.ts`: `conteudoConfere`, `espacoParaGravar`, `passaDoTeto`, `pertoDoTeto`. A regra do teto fica aqui, não no repositório.
- `pedirPersistencia()` em `src/repositories/armazenamento.ts`, chamada ao cadastrar a primeira matéria.

Tipo e limites em [[contratos]].

## Verificado (2026-12-27)
- Testes: 266 passaram em 21 arquivos (log do fechamento do M8), com `audios.test.tsx`, `audio.test.ts` e `repositorios.test.ts`.
- Ponta a ponta: 30 passaram no Chromium, em computador claro e celular escuro (log do M8). A gravação usa microfone simulado, por isso o canal é o Chromium completo, não o headless shell.
- Lint, tipos e build sem erro (ver [[m8-entrega]]).

## Revisões
- Conformidade: aprovada com ajustes. O ajuste da regra do teto (estava em dois repositórios) foi aplicado no M8. Sugestões abertas: tamanhos repetidos à mão (50 MB, 200 MB e 320 MB) sem derivar de `LIMITES`, em `gravador.ts` e `repositories/erros.ts`; fator de 80% solto em `models/audio.ts`.
- Segurança: sem achado crítico, alto ou médio. Baixa corrigida: o pedido de microfone agora é conferido de novo antes de `getUserMedia`, e quem já saiu da aba não vê o pedido.

## Não verificado
- Microfone real: gravar 10 s, ouvir, sair da aba durante a gravação e ver o indicador do microfone apagar.
- Safari e iOS (formato mp4) e Firefox.
- Limite de 4 h e teto de 200 MB com gravação real: testados com valores simulados.

Relacionadas: [[grade]], [[contratos]], [[arquitetura-mvvm]], [[decisoes]], [[m1-persistencia]], [[m8-entrega]].
