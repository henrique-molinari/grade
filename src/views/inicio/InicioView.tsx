import { useState } from 'react';
import type { Materia } from '@/models/materia';
import { useMaterias } from '@/viewmodels/useMaterias';
import { useTituloPagina } from '@/viewmodels/useTituloPagina';
import botoes from '@/views/comum/Botao.module.css';
import { Dialogo } from '@/views/comum/Dialogo';
import lista from '@/views/comum/Lista.module.css';
import { Mensagem } from '@/views/comum/Mensagem';
import { RegistrosInvalidos } from '@/views/comum/RegistrosInvalidos';
import { CartaoMateria } from './CartaoMateria';
import { FormularioMateria } from './FormularioMateria';
import { Painel } from './Painel';
import estilos from './Inicio.module.css';

type Janela = { tipo: 'criar' } | { tipo: 'editar' | 'excluir'; materia: Materia };

export function InicioView() {
  useTituloPagina();
  const doInicio = useMaterias();
  const { materias, invalidas, erro, falha, criar, editar, excluir, apagarInvalidas } = doInicio;
  const [janela, definirJanela] = useState<Janela>();
  const fechar = () => {
    definirJanela(undefined);
  };

  if (erro) return <Mensagem titulo="Não foi possível abrir as matérias.">{erro}</Mensagem>;
  if (!materias) return <p>Carregando…</p>;

  const novaMateria = (
    <button
      type="button"
      className={botoes.principal}
      onClick={() => {
        definirJanela({ tipo: 'criar' });
      }}
    >
      Nova matéria
    </button>
  );

  return (
    <>
      {falha && (
        <p role="alert" className={lista.alerta}>
          {falha}
        </p>
      )}
      <RegistrosInvalidos
        quantidade={invalidas}
        itensLigados={doInicio.itensDasInvalidas}
        aoApagar={apagarInvalidas}
      />
      {materias.length === 0 ? (
        <Mensagem titulo="Nenhuma matéria cadastrada.">
          <p>Crie a primeira para começar.</p>
          {novaMateria}
        </Mensagem>
      ) : (
        <>
          <Painel materias={materias} />
          <div className={lista.barra}>
            <h1>Matérias</h1>
            {novaMateria}
          </div>
          <ul className={estilos.grade}>
            {materias.map((materia) => (
              <CartaoMateria
                key={materia.id}
                materia={materia}
                aoEditar={() => {
                  definirJanela({ tipo: 'editar', materia });
                }}
                aoExcluir={() => {
                  definirJanela({ tipo: 'excluir', materia });
                }}
              />
            ))}
          </ul>
        </>
      )}
      {(janela?.tipo === 'criar' || janela?.tipo === 'editar') && (
        <FormularioMateria
          materia={janela.tipo === 'editar' ? janela.materia : undefined}
          aoSalvar={(dados) =>
            janela.tipo === 'editar' ? editar(janela.materia.id, dados) : criar(dados)
          }
          aoFechar={fechar}
        />
      )}
      {janela?.tipo === 'excluir' && (
        <Dialogo
          titulo="Excluir matéria?"
          confirmar="Excluir"
          aoConfirmar={() => excluir(janela.materia.id)}
          aoFechar={fechar}
        >
          <p>
            “{janela.materia.nome}” e tudo que é dela (tarefas, horários, resumos, áudios e
            exercícios) serão excluídos. Não dá para desfazer.
          </p>
        </Dialogo>
      )}
    </>
  );
}
