---
tipo: modulo
status: concluido
resumo: "Página Dados com exportação e importação em JSON, foco de acessibilidade, remoção do Zustand e fechamento dos achados de M1 a M7."
tags: [modulo, m8, entrega]
criado: 2026-12-27
atualizado: 2026-12-27
---

# M8: Dados, qualidade e entrega

Caminho: `src/views/dados` (`DadosView.tsx`, `Dados.module.css`), `src/views/comum` (`Dialogo.tsx`, `RegistrosInvalidos.tsx`, `Estrutura.tsx`), `src/viewmodels/useCopia.ts`, `src/models/copia.ts`, `src/repositories/copia.ts`, `src/repositories/copia.test.ts`, `src/app/dados.test.tsx`, `testes/arquitetura.test.ts`, `testes/contraste.test.ts`, `e2e/audios-dados.spec.ts`, `eslint.config.js`. Verificado em 2026-12-27.

Commits na branch `development`: `52709d1` (exportação e importação, com [[m7-audio]]), `95d0e8c` (testes de áudios, exportação, importação e acessibilidade) e `ad89401` (README padronizado).

## Entregue
- Página Dados: exportar tudo em um arquivo JSON (áudio em base64). Importar com esquema Zod estrito, formato e versão literais, limite de 320 MB, confirmação e uma só transação. O que já existe só é substituído se a pessoa marcar; nada é apagado (RN-015).
- Exportação recusa cópia acima dos limites da importação (tamanho e 100.000 registros por tipo). Corrige o achado médio da passada de segurança.
- Registros corrompidos: a exportação os guarda à parte. O diálogo de "Apagar corrompidos" informa a quantidade e os itens ligados, e oferece exportar antes.
- Acessibilidade: o foco volta ao conteúdo quando o item que abriu a janela some. Há teste só por teclado; contraste coberto por `testes/contraste.test.ts`.
- Baixas fechadas: cópias órfãs de rascunho em `localStorage` são removidas; "tentar registrar de novo" no exercício; formulário alterado segura a recarga vinda de outra aba.
- Zustand removido: pacote, lockfile, regra do lint, testes do lint e licença. Nenhuma dependência nova em M7 e M8.

## Contratos
- `repositorioCopia`: `exportar(agora?)` devolve `{ arquivo, naoReconhecidos }`; `ler(arquivo)` devolve `CopiaLida`; `contarExistentes`; `importar(copia, { substituir })`, numa transação.
- `useCopia()`: análise do arquivo escolhido e importação.
- `src/models/copia.ts`: `FORMATO_COPIA` (`grade`), `VERSAO_COPIA` (1), `TIPOS_DA_COPIA` e `esquemaCopia`.
- Limites em `LIMITES`: `bytesCopia` (320 MB) e `registrosPorTipoNaCopia` (100.000).

## Verificado (2026-12-27)
- Lint (ESLint e Prettier) e tipos (`tsc`): sem erro. Build: gera o service worker com os pacotes das abas (log do fechamento).
- Testes: 266 passaram em 21 arquivos, no log do fechamento. Na revisão anterior a contagem era 257, antes dos testes de áudio e cópia.
- Ponta a ponta: 30 passaram no Chromium, em computador claro e celular escuro. Em repetição de 5 vezes, 150 de 150 (revisão do M8).
- Dependências: `npm audit` sem vulnerabilidades; `npm audit signatures` verificado.
- Tempo medido no Chromium deste computador: cópia de 261 MiB importada em 1,8 s; exportação de 319 MiB em 5,8 s.

## Revisões
- Conformidade: aprovada com ajustes; aplicados: regra RN-014 no domínio, testes de `beforeunload` e de cópias órfãs. Sugestões abertas: constantes repetidas fora de `LIMITES`; nome `lista` encobre o import de CSS em `DadosView.tsx`; a data do nome do arquivo usa UTC, e o restante do app usa o calendário local; `Dialogo.tsx` depende do id `conteudo` de `Estrutura.tsx`; comentário de `eslint.config.js` ainda fala em "store".
- Segurança (passada geral final): sem achado crítico ou alto. Médio (exportação gerar cópia que a importação recusa) corrigido. Baixas: pedido de microfone corrigido; cabeçalhos de hospedagem em aberto.

## Achados abertos
- Baixa: a hospedagem precisa enviar `frame-ancestors`, `nosniff`, HSTS, `Permissions-Policy` (microfone só para a própria origem) e a rota de retorno para `index.html`. Depende da escolha da hospedagem, ver [[estado]].
- Memória: exportar e importar montam tudo em memória. Perto de 200 MB de áudio pode pesar em celular (não medido).

## Não verificado
- Cabeçalhos de hospedagem: passo é configurar na hospedagem escolhida e conferir os cabeçalhos da resposta. Não há como verificar sem hospedagem.
- Microfone real, Safari, iOS, Firefox e celular real.
- Memória ao exportar e importar perto do limite em celular.

Relacionadas: [[grade]], [[contratos]], [[arquitetura-mvvm]], [[decisoes]], [[dependencias]], [[m7-audio]], [[m1-persistencia]].
