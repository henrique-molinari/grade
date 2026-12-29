# Regras de negócio

Cada regra tem um só lugar no código, marcado com o identificador.

| ID | Regra | Onde |
| --- | --- | --- |
| RN-001 | Excluir uma matéria exclui tudo que é dela, numa única transação: ou sai tudo, ou nada. | `src/repositories/materias.ts` |
| RN-002 | Tarefa nova entra no fim da primeira etapa, ou da etapa em que foi pedida. | `src/models/tarefa.ts` |
| RN-003 | Tarefa movida ocupa a posição escolhida (além do fim, vai para o fim) e a coluna de destino é renumerada. | `src/models/tarefa.ts` |
| RN-004 | Só se cria item para uma matéria que existe. | `src/repositories/itensDaMateria.ts` |
| RN-005 | Toda questão tem exatamente uma alternativa correta. | `src/models/questao.ts` |
| RN-006 | As alternativas de uma questão são diferentes entre si, sem contar espaços nas pontas. | `src/models/questao.ts` |
| RN-007 | O bloco do planner termina depois de começar, no mesmo dia. | `src/models/bloco.ts` |
| RN-008 | Os acertos de uma tentativa não passam do total de questões. | `src/models/tentativa.ts` |
| RN-009 | Dois horários se sobrepõem quando, no mesmo dia, um começa antes de o outro terminar. É aviso, não impede salvar. | `src/models/bloco.ts` |
| RN-010 | A semana do planner vai de domingo a sábado, no calendário local. | `src/models/semana.ts` |
| RN-011 | Cada questão vale um acerto quando a alternativa escolhida é a correta. | `src/models/questao.ts` |
| RN-012 | O texto de um resumo não substitui o que outra aba gravou depois de a edição começar; a pessoa é avisada e os dois ficam. | `src/models/rascunho.ts` |
| RN-013 | O áudio só é aceito quando o começo do arquivo é do formato declarado. | `src/models/audio.ts` |
| RN-014 | Cada áudio tem até 50 MB e 4 horas; todos somados, até 200 MB, com aviso a partir de 80%. | `src/models/audio.ts` |
| RN-015 | A importação grava tudo numa transação e só substitui o que já existe quando a pessoa pede; nada é apagado. | `src/repositories/copia.ts` |
| RN-016 | A primeira conta usada no aparelho fica com os dados que já existiam; as demais têm banco próprio. Conta local antiga é reconhecida pelo e-mail. | `src/repositories/contas.ts` |
| RN-017 | E-mail não se repete (sem diferenciar maiúsculas) e a senha tem de 8 a 128 caracteres. | `src/models/conta.ts`, `servidor/src/contas.ts` |
| RN-018 | O quadro de uma matéria tem de 2 a 12 etapas, sem nomes repetidos. Tarefas de etapa removida vão para a primeira. | `src/models/quadro.ts` |
| RN-019 | A última etapa do quadro é a de concluídas. | `src/models/quadro.ts` |
| RN-022 | O link de troca de senha vale 30 minutos e uma só vez; trocar encerra todas as sessões. A resposta não revela se a conta existe. | `servidor/src/contas.ts` |
