---
tipo: estado
status: ativo
resumo: "Versão web publicada, com contas no servidor, e pendências abertas em 2026-12-28."
tags: [estado]
criado: 2026-12-27
atualizado: 2026-12-28
---

# Estado (2026-12-28)

A versão web do [[grade]] está nas branches `development` e `main` (iguais) e publicada em <https://grade.guaxim.com>. Os módulos planejados estão concluídos, com todos os módulos planejados concluídos: M0 (commits `41a89c9` a `157541e`), M1 (`677a313`, `61ef24f` e `817018b`), M2 e M3 (`d02f8f0` e `61aa6bf`), M4, M5 e M6 (`1ef983e` e `688e681`), M7 e M8 (`52709d1` e `95d0e8c`) e o README padronizado (`ad89401`). O aplicativo cadastra, edita e exclui matérias; gerencia tarefas no kanban; escreve resumos em texto com salvamento automático; grava, ouve e gerencia áudios por matéria; monta o planner semanal; cadastra e pratica exercícios; exporta e importa todos os dados em JSON. O conteúdo dos estudos grava no navegador; um servidor próprio guarda as contas.

| Módulo | Conteúdo | Situação |
|---|---|---|
| M0 | Fundação e fim do Flutter | concluído, ver [[m0-fundacao]] |
| M1 | Persistência | concluído, ver [[m1-persistencia]] |
| M2 | Matérias | concluído, ver [[m2-materias]] |
| M3 | Kanban | concluído, ver [[m3-kanban]] |
| M4 | Resumos em texto | concluído, ver [[m4-resumos]] |
| M5 | Planner | concluído, ver [[m5-planner]] |
| M6 | Exercícios | concluído, ver [[m6-exercicios]] |
| M7 | Áudio | concluído, ver [[m7-audio]] |
| M8 | Dados, qualidade e entrega | concluído, ver [[m8-entrega]] |

## Depois dos módulos (2026-12-28)
- Contas no servidor, troca de senha por e-mail, tema claro e escuro e barra de navegação.
- Quadro kanban personalizável, com etapas, disposição, cartões e cores (ver [[decisoes]]).
- README no padrão dos outros repositórios, com telas em `docs/assets/`, e logo com as pontas do topo completadas.
- Ponte com assistentes externos pronta só na branch local `feature/ponte-ia`: não enviada, não publicada e ainda sem o login no servidor.

## Pendências abertas
- E-mail: a porta 25 está bloqueada no servidor, e faltam os registros SPF e DKIM no DNS. Até lá a troca de senha responde que o envio está indisponível.
- GitHub: o relato privado de vulnerabilidade, citado no `SECURITY.md`, precisa ser ligado nas configurações do repositório.
- O e-mail não é confirmado no cadastro, e não há sincronização entre aparelhos.
- Memória ao exportar e importar perto de 200 MB de áudio, em celular: não medida ([[m8-entrega]]).
- Rascunho: os campos `base` e `enviado` não têm tamanho máximo próprio (baixa, de [[m4-resumos]]).
- Exercícios: "todas respondidas" sem identificador de regra; falha ao gravar o resultado não permite regravar a rodada (baixa, de [[m6-exercicios]]).
- Planner: derivações de exibição ainda na view (sugestão de [[m5-planner]]); o dia de hoje só atualiza na próxima interação (informativo).
- Kanban: falta teste que reproduza isoladamente o caso do fim de uma gravação (ver [[m3-kanban]]).
- Constantes de tamanho repetidas fora de `LIMITES` e demais sugestões de conformidade de M7 e M8 ([[m7-audio]], [[m8-entrega]]).

## Não verificado em navegador real
- Microfone real: gravar 10 s, ouvir, sair da aba gravando e ver o indicador do microfone apagar ([[m7-audio]]).
- Safari, Firefox e celular real. Gravação ao sair ou ocultar a página em Safari e iOS (`beforeunload` não é confiável nesses aparelhos).
- Efeito de `navigator.storage.persist()`, leitor de tela real e toque em aparelho real.
- Conflito entre duas abas reproduzido à mão no navegador: coberto por teste automatizado.

Ver também [[decisoes]], [[contratos]], [[arquitetura-mvvm]], [[dependencias]] e [[index]].
