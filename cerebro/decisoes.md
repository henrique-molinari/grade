---
tipo: decisao
status: aceita
resumo: "Decisões do produto e da técnica, com o motivo e as alternativas de cada uma."
tags: [decisao]
criado: 2026-12-27
atualizado: 2026-12-27
---

# Decisões (2026-12-27)

## Aplicação web na raiz do repositório
O protótipo Flutter foi removido e a aplicação TypeScript e React nasce na raiz. O estado final do protótipo fica na tag `legado-flutter`. Ver [[grade]].

## Pastas por camada, não por funcionalidade
Deixa as restrições de importação simples e verificáveis pelo lint. A alternativa, pastas por funcionalidade, agrupa melhor o que muda junto, mas complica as regras. Ver [[arquitetura-mvvm]].

## View pode importar models
Tipos e constantes, como as cores, são usados direto pela view. Repositório e banco continuam barrados.

## Cores das matérias em uma única fonte
Ficam só em `src/models/cores.ts`, não em CSS. O texto sobre cada cor é preto ou branco conforme o contraste, porque o branco fixo do protótipo falharia o nível AA em várias cores.

## Atualização do app só com aviso
O aviso oferece "Depois" ou "Atualizar", para não recarregar durante a escrita.

## Política de conteúdo só no build
O servidor de desenvolvimento injeta scripts e estilos inline.

## Banco local com Dexie e esquema versionado (M1)
Os dados ficam no IndexedDB pelo Dexie. A versão 1 do esquema é a publicada: mudança entra como nova versão com `upgrade()`, nunca editando a anterior. Toda tabela de itens tem índice `materiaId`, que a exclusão em cascata usa.

## Validação com Zod na leitura e na gravação (M1)
Todo registro é validado ao sair e ao entrar no banco. Um registro inválido sai da lista e é contado em `invalidos`, mas continua no banco, para não apagar dado sem a pessoa pedir. Zod roda com `jitless`, porque a política de conteúdo bloqueia `new Function`. O lint barra `zod` direto fora de `src/models/validacao.ts`.

## Exclusão em cascata numa só transação (M1, RN-001)
Excluir a matéria apaga tudo que é dela numa transação: ou sai tudo, ou nada. A transação evita órfãos se a operação parar no meio.

## Nomes dos status do kanban (M1)
Os status são `aFazer`, `fazendo`, `revisar` e `feito`. A especificação previa `estudando` e `concluido`. A escolha foi do produto. Trocar os valores depois da versão 1 publicada exige migração; por isso a decisão foi registrada agora. Alternativa não adotada: `estudando` e `concluido`, da especificação.

## Ordem das tarefas em função pura (M1, RN-002 e RN-003)
Calcular a posição de uma tarefa nova ou movida fica em `src/models/tarefa.ts`, testado sem banco. O repositório só lê, grava e renumera dentro da transação.

## Versões
TypeScript 6.0.3 em vez de 7.x, porque o typescript-eslint exige versão abaixo de 6.1. O `.npmrc` só aceita versões publicadas há 7 dias ou mais e não roda scripts de instalação de terceiros. Há um override de `glob` no `workbox-build` para eliminar avisos de vulnerabilidade. Ver [[dependencias]].

## Licença proprietária
`LICENSE`, `SECURITY.md` e `docs/LICENCAS_TERCEIROS.md` acompanham o repositório. Titular: Henrique Molinari.

## Arraste do kanban com @dnd-kit (M3)
O arraste usa `@dnd-kit/core`, `sortable` e `utilities`, versões fixas e licença MIT. Ele oferece arraste pelo ponteiro e pelo teclado, com anúncios para leitor de tela. Motivo: o arraste pelo teclado e os anúncios exigiriam código próprio sem essa base. A tela também tem uma alternativa sem arraste (seletor de coluna, subir e descer), então o arraste é um ganho, não a única via. Não há registro de outras bibliotecas avaliadas. Ver [[dependencias]] e [[m3-kanban]].

## Texto do estado vazio (M2)
Sem matérias, a tela diz "Crie a primeira para começar." e tem o botão "Nova matéria". O protótipo dizia "Toque no + para começar.", mas a barra não tem mais o botão "+", e o botão é o mesmo com toque ou mouse. Ver [[m2-materias]].
