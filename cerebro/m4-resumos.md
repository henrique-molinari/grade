---
tipo: modulo
status: concluido
resumo: "Resumos em texto por matéria, com salvamento automático, cópia local e aviso de conflito entre abas."
tags: [modulo, m4, resumos]
criado: 2026-12-27
atualizado: 2026-12-27
---

# M4: Resumos em texto

Caminho: `src/views/resumos` (`ResumosView.tsx`, `EditorResumo.tsx`), `src/viewmodels/rascunhos.ts`, `useResumos.ts`, `useEditorResumo.ts`, `src/models/resumo.ts`, `src/models/rascunho.ts`, `src/repositories/resumos.ts`, `rascunhosLocais.ts`, `src/app/resumos.test.tsx`, `e2e/estudo.spec.ts`. Verificado em 2026-12-27.

Commits na branch `development`: `1ef983e` (funcionalidade, dividida com [[m5-planner]] e [[m6-exercicios]] no mesmo commit) e `688e681` (testes da funcionalidade e correção de testes intermitentes).

## Entregue
- Vários resumos por matéria: criar, renomear, editar o texto e excluir com confirmação. O resumo aberto fica no endereço da aba.
- Texto puro, sem HTML: o texto sai só como conteúdo do React.
- Salvamento automático 600 ms depois da última tecla, com estados "Alterações não salvas", "Salvando", "Salvo" e "Não salvo", e o botão "Tentar salvar de novo" após falha.
- Gravação imediata ao trocar de resumo ou de aba, em `pagehide` e ao ocultar a página.
- Texto ainda não gravado sobrevive à troca de aba: o rascunho fica em memória (`rascunhos.ts`) até a tela fechar.
- Cópia síncrona em `localStorage` (`rascunhosLocais.ts`), validada com Zod na escrita e na leitura. Serve para não perder texto numa recarga ou na saída: se a cópia não couber, a saída da página pede confirmação. A cópia é apagada depois de gravar e ao excluir o resumo ou a matéria.
- Conflito entre abas ([[decisoes]], RN-012): o resumo tem `atualizadoEm`. Se outra aba gravou depois que a edição começou, o texto desta aba não substitui o gravado; a tela avisa que o resumo foi alterado em outra aba e oferece "Guardar o meu em uma cópia e ver o outro", que cria um resumo novo com o texto local. Nenhum dos dois textos se perde.

## Contratos de gravação
- `repositorioResumos.salvarTexto(id, { texto, base })` grava a não ser que o registro tenha mudado; devolve `null` no conflito. Lê e grava na mesma transação.
- `itensDaMateria` ganhou `obter` (RN-004 vale para criação; `obter` só lê).
- Validação de limites: título até 200 caracteres, texto até 200.000 (`LIMITES.textoResumo`).

## Verificado (2026-12-27)
- Testes: 207 passaram, com `resumos.test.tsx` cobrindo criar, renomear e excluir; salvamento; troca de aba; cópia local; conflito entre abas; falha de gravação; texto puro.
- Ponta a ponta: 22 passaram (Chromium, computador claro e celular escuro), incluindo a recarga com texto pendente. Repetição de 40 execuções da recarga: 80 de 80 nos dois perfis.
- Lint, formatação, tipos e build sem erro; o pacote da aba fica separado (`lazy`), com o maior pacote de 315 kB.

## Revisões
- Conformidade: uma reprovação (B1) foi corrigida: a gravação na saída era assíncrona e a página podia fechar antes. A correção foi a cópia síncrona em `localStorage`. Depois, aprovada com sugestões.
- Segurança: crítica e alta zeradas. Achado de média (duas abas sobrescreverem o texto) resolvido por RN-012. Baixas: rascunho em memória depois de fechar a tela e erro antigo que não é limpo após gravação nova. As duas foram tratadas com o fim da entrada ao fechar a tela e o `erro` zerado no sucesso.

## Achados abertos
- Baixa: cópias órfãs em `localStorage` quando o registro sai por "Apagar corrompidos" de resumos ou matérias, ou quando o resumo corrompido sai junto com a matéria. Fechado em M8 ([[m8-entrega]]).
- Baixa: `enviado` e `base` do modelo de rascunho não têm tamanho máximo próprio.
- Baixa: "Apagar corrompidos" sem exportação prévia. Fechado em M8 ([[m8-entrega]]).

## Não verificado
- Safari e iOS, e celular real: a garantia de salvar ao sair depende de `pagehide` e de ocultar a página, porque `beforeunload` não é confiável nesses aparelhos.
- Queda real de cota do navegador.
- Leitor de tela real e Firefox.
- Conflito entre duas abas reproduzido à mão no navegador (o teste automatizado cobre o caminho do repositório e da tela).

Relacionadas: [[grade]], [[contratos]], [[arquitetura-mvvm]], [[m1-persistencia]], [[decisoes]].
