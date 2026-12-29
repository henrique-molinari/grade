// Dados de demonstração da conta de teste.
import type { Bloco } from './bloco';
import { CORES_MATERIA } from './cores';
import type { Materia } from './materia';
import type { Questao } from './questao';
import type { Resumo } from './resumo';
import { somarDias } from './semana';
import type { StatusTarefa, Tarefa } from './tarefa';

export function dadosDeExemplo(hoje: string, novoId: () => string) {
  const diaSemana = new Date(`${hoje}T00:00:00Z`).getUTCDay();
  const materia = (nome: string, cor: number): Materia => ({
    id: novoId(),
    nome,
    cor: (CORES_MATERIA[cor] ?? CORES_MATERIA[0]).hex,
  });
  const calculo = materia('Cálculo', 0);
  const historia = materia('História', 1);
  const redes = materia('Redes de Computadores', 2);

  const tarefa = (
    dona: Materia,
    titulo: string,
    status: StatusTarefa,
    dias: number | null,
    ordem = 0,
    descricao = '',
  ): Tarefa => ({
    id: novoId(),
    materiaId: dona.id,
    titulo,
    status,
    ordem,
    prazo: dias === null ? null : somarDias(hoje, dias),
    ...(descricao && { descricao }),
  });

  const bloco = (dona: Materia, depois: number, inicio: string, fim: string): Bloco => ({
    id: novoId(),
    materiaId: dona.id,
    diaSemana: (diaSemana + depois) % 7,
    inicio,
    fim,
  });

  const resumo: Resumo = {
    id: novoId(),
    materiaId: calculo.id,
    titulo: 'Derivadas',
    texto: 'A derivada mede a taxa de variação.\n\nRegra da potência: (xⁿ)′ = n·xⁿ⁻¹.',
  };

  const questao: Questao = {
    id: novoId(),
    materiaId: calculo.id,
    enunciado: 'Qual é a derivada de x²?',
    alternativas: ['x', '2x', 'x³/3'],
    correta: 1,
  };

  return {
    materias: [calculo, historia, redes],
    tarefas: [
      tarefa(calculo, 'Lista 3 de derivadas', 'aFazer', 1, 0, 'Exercícios 1 a 12 do capítulo 3.'),
      tarefa(calculo, 'Revisar limites', 'fazendo', 3),
      tarefa(historia, 'Ler capítulo sobre a Era Vargas', 'aFazer', -1),
      tarefa(historia, 'Fichamento entregue', 'feito', null),
      tarefa(redes, 'Relatório do laboratório de sub-redes', 'revisar', 6),
    ],
    blocos: [
      bloco(calculo, 0, '08:00', '09:30'),
      bloco(redes, 0, '19:00', '20:30'),
      bloco(historia, 1, '14:00', '15:00'),
    ],
    resumos: [resumo],
    questoes: [questao],
  };
}
