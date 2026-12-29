---
tipo: decisao
status: aceita
resumo: "Decisões do produto e da técnica, com o motivo e as alternativas de cada uma."
tags: [decisao]
criado: 2026-12-27
atualizado: 2026-12-28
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

## Cópia local do rascunho em localStorage (M4)
O IndexedDB é assíncrono, e a página pode fechar antes de a transação terminar. Por isso o texto ainda não gravado também vai, de forma síncrona, para `localStorage` (`src/repositories/rascunhosLocais.ts`), validado com Zod. A cópia é apagada depois que a gravação termina e quando o resumo ou a matéria é excluído. Motivo: a gravação só no `beforeunload` falhou numa verificação de ponta a ponta (texto perdido ao recarregar). Alternativas não adotadas: gravar só no IndexedDB (perde texto se a página fecha antes); confiar só em `beforeunload` (não é confiável em celular). O custo é o limite de tamanho do `localStorage`: se a cópia não cabe, a saída pede confirmação. Ver [[m4-resumos]].

## Conflito entre abas: o texto não sobrescreve (M4, RN-012)
O resumo guarda `atualizadoEm`. Uma gravação só troca o texto se o registro ainda for o de onde a edição partiu (ou o que ela mesma enviou). Se outra aba gravou antes, a edição vira conflito: a tela avisa, e a pessoa pode guardar o texto desta aba em um resumo novo. Nenhum texto se perde, e a escolha fica com a pessoa. Antes da correção, a última gravação vencia e apagava o trabalho de outra aba sem aviso; a revisão de segurança apontou isso como média. Não há registro de outra opção avaliada. O teste de RN-012 está em `src/app/resumos.test.tsx`. Ver [[m4-resumos]].

## Abas carregadas sob demanda (M4 a M6)
Cada aba do planner, kanban, resumos e exercícios vira um pacote próprio, baixado ao abrir (`lazy` em `src/app/rotas.tsx`), e React e os dados ficam em pacotes separados (`vite.config.ts`). Motivo: manter o pacote inicial pequeno. Com a divisão, o build não dá aviso de 500 kB (maior pacote de 315 kB). Não há registro de outra opção avaliada. Os pacotes de aba ficam guardados para uso offline pelo service worker. Ver [[arquitetura-mvvm]].

## Semana do planner de domingo a sábado (M5, RN-010)
A semana começa no domingo, no calendário local, e a conta de datas usa texto `AAAA-MM-DD` sem depender do fuso (`src/models/semana.ts`). Não há registro de outra opção avaliada. A sobreposição de blocos é só aviso, não impede salvar (RN-009). Ver [[m5-planner]].

## Acertos de exercícios sem campo gravado (M6, RN-011)
O total de acertos é calculado pelas respostas e pelas questões, com a mesma função (`acertou`) nas duas telas. Não há registro de outra opção avaliada. Ver [[m6-exercicios]].

## Áudios no banco local, como Blob (M7)
Os áudios ficam numa tabela do IndexedDB, como Blob, no mesmo banco dos demais dados. Assim a exclusão em cascata da matéria e a cópia os tratam junto. Não há registro de outra opção avaliada. Ver [[m7-audio]].

## Microfone só depois de um clique (M7)
A página só pede o microfone quando a pessoa aciona gravar. Ao sair da aba, a gravação para e o que foi gravado é salvo; se a permissão chega depois da saída, o fluxo é solto sem gravar. Motivo: não pedir a permissão sem intenção e não deixar trilha aberta fora da aba. Não há registro de outra opção avaliada. Ver [[m7-audio]].

## Limites de áudio em um só lugar (M7 e M8, RN-014)
Tamanho por áudio (50 MB), duração (4 h) e total (200 MB) ficam em `LIMITES`. A regra do total fica em `src/models/audio.ts`, não no repositório: estava em dois lugares e foi unificada na revisão de conformidade. O total é conferido dentro da transação de gravação e de importação. Motivo: proteger o armazenamento do navegador, e garantir que a cópia exportada caiba no limite de importação (320 MB). Ver [[m7-audio]].

## Formato do áudio pelo conteúdo (M7, RN-013)
O tipo declarado não basta: o começo do arquivo precisa ser do formato declarado (`conteudoConfere`). Vale ao gravar e ao importar. Motivo: a cópia importada vem de fora, e o tipo é só um texto. Achado de [[m1-persistencia]], fechado no M7.

## Cópia em um arquivo JSON, com áudio em base64 (M8, RN-015)
A exportação gera um único arquivo JSON com todos os dados; o áudio vai em base64. A importação usa os mesmos esquemas Zod estritos, confere tamanho e quantidade de registros antes do `JSON.parse` e grava tudo numa transação. Nada é apagado: o que já existe só é substituído quando a pessoa marca. Motivo: um arquivo só, que a pessoa guarda e lê. Não há registro de outra opção avaliada. Ver [[m8-entrega]].

## Zustand removido (M8)
Instalado no M0 e sem uso até o M8, foi removido: pacote, lockfile, regra do lint e licença. O estado das telas fica nos viewmodels e no banco local; não há estado global. Motivo: dependência sem uso. Não há registro de outra opção avaliada. Ver [[dependencias]] e [[arquitetura-mvvm]].

## Login local, sem servidor (2026-12-28, RN-016 e RN-017)
Contas com e-mail e senha ficam no próprio navegador, cada uma com o seu banco. A senha é guardada como hash PBKDF2; os dados não são criptografados. Motivo: o aplicativo não tem servidor. Alternativa não adotada: autenticação em servidor com sincronização, que exigiria backend e mudaria a privacidade do produto. Ver [[grade]] e [[arquitetura-mvvm]].

## Quadro personalizável por matéria (2026-12-28, RN-018 e RN-019)
As etapas, a disposição e a exibição do cartão ficam num campo opcional da matéria, então não há mudança de esquema no banco e a cópia exportada leva o quadro junto. No toque, o arraste começa ao segurar o cartão, para o dedo continuar rolando a tela. Ver [[m3-kanban]] e [[m2-materias]].

## Contas no servidor e e-mail próprio (2026-12-28, RN-022)
Substitui o login local. Um servidor sem dependências, em `servidor/`, guarda as contas em SQLite, com senha em scrypt e sessão em cookie, e serve o aplicativo no mesmo endereço. Os dados de estudo continuam no aparelho. O e-mail é entregue direto ao destinatário, assinado com DKIM, porque a escolha foi não usar provedor; a entrega depende da porta 25 e do DNS. Ver [[arquitetura-mvvm]] e [[grade]].
