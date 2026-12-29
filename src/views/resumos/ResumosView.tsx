import { useState } from 'react';
import { useOutletContext, useSearchParams } from 'react-router';
import type { Materia } from '@/models/materia';
import type { Resumo } from '@/models/resumo';
import { LIMITES } from '@/models/validacao';
import { useResumos } from '@/viewmodels/useResumos';
import botoes from '@/views/comum/Botao.module.css';
import { Campo } from '@/views/comum/Campo';
import { Dialogo } from '@/views/comum/Dialogo';
import lista from '@/views/comum/Lista.module.css';
import { Mensagem } from '@/views/comum/Mensagem';
import { RegistrosInvalidos } from '@/views/comum/RegistrosInvalidos';
import { EditorResumo } from './EditorResumo';
import estilos from './Resumos.module.css';

type Janela = { tipo: 'criar' } | { tipo: 'renomear' | 'excluir'; resumo: Resumo };

export function ResumosView() {
  const materia = useOutletContext<Materia>();
  const resumosDaMateria = useResumos(materia.id);
  const { resumos, invalidos, erro, falha } = resumosDaMateria;
  const { criar, renomear, excluir, apagarInvalidos, guardarCopia } = resumosDaMateria;
  // O resumo aberto fica no endereço, para continuar aberto ao recarregar.
  const [parametros, definirParametros] = useSearchParams();
  const [janela, definirJanela] = useState<Janela>();
  const fechar = () => {
    definirJanela(undefined);
  };
  const abrir = (id: string) => {
    definirParametros({ resumo: id }, { replace: true });
  };

  if (erro) return <Mensagem titulo="Não foi possível abrir os resumos.">{erro}</Mensagem>;
  if (!resumos) return <p>Carregando…</p>;

  const aberto = resumos.find((r) => r.id === parametros.get('resumo')) ?? resumos[0];

  return (
    <>
      {falha && (
        <p role="alert" className={lista.alerta}>
          {falha}
        </p>
      )}
      <RegistrosInvalidos quantidade={invalidos} aoApagar={apagarInvalidos} />
      <div className={lista.barra}>
        <button
          type="button"
          className={botoes.principal}
          onClick={() => {
            definirJanela({ tipo: 'criar' });
          }}
        >
          Novo resumo
        </button>
      </div>
      {!aberto ? (
        <p>Nenhum resumo nesta matéria.</p>
      ) : (
        <div className={estilos.colunas}>
          <nav aria-label="Resumos da matéria">
            <ul className={estilos.lista}>
              {resumos.map((resumo) => (
                <li key={resumo.id}>
                  <button
                    type="button"
                    className={estilos.item}
                    aria-current={resumo.id === aberto.id}
                    onClick={() => {
                      abrir(resumo.id);
                    }}
                  >
                    {resumo.titulo}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
          <section className={estilos.editor} aria-label={aberto.titulo}>
            <div className={estilos.topo}>
              <h2>{aberto.titulo}</h2>
              <button
                type="button"
                className={botoes.secundario}
                aria-label={`Renomear ${aberto.titulo}`}
                onClick={() => {
                  abrir(aberto.id);
                  definirJanela({ tipo: 'renomear', resumo: aberto });
                }}
              >
                Renomear
              </button>
              <button
                type="button"
                className={botoes.secundario}
                aria-label={`Excluir ${aberto.titulo}`}
                onClick={() => {
                  definirJanela({ tipo: 'excluir', resumo: aberto });
                }}
              >
                Excluir
              </button>
            </div>
            <EditorResumo
              key={aberto.id}
              id={aberto.id}
              titulo={aberto.titulo}
              aoGuardarCopia={() => {
                abrir(aberto.id);
                void guardarCopia(aberto.id, aberto.titulo);
              }}
            />
          </section>
        </div>
      )}
      {(janela?.tipo === 'criar' || janela?.tipo === 'renomear') && (
        <FormularioTitulo
          resumo={janela.tipo === 'renomear' ? janela.resumo : undefined}
          aoSalvar={(titulo) =>
            janela.tipo === 'renomear' ? renomear(janela.resumo.id, titulo) : criar(titulo, abrir)
          }
          aoFechar={fechar}
        />
      )}
      {janela?.tipo === 'excluir' && (
        <Dialogo
          titulo="Excluir resumo?"
          confirmar="Excluir"
          aoConfirmar={() => excluir(janela.resumo.id)}
          aoFechar={fechar}
        >
          <p>“{janela.resumo.titulo}” e o texto dele serão excluídos. Não dá para desfazer.</p>
        </Dialogo>
      )}
    </>
  );
}

function FormularioTitulo({
  resumo,
  aoSalvar,
  aoFechar,
}: {
  resumo: Resumo | undefined;
  aoSalvar: (titulo: string) => Promise<string | null>;
  aoFechar: () => void;
}) {
  const [titulo, definirTitulo] = useState(resumo?.titulo ?? '');
  return (
    <Dialogo
      titulo={resumo ? 'Renomear resumo' : 'Novo resumo'}
      confirmar={resumo ? 'Salvar' : 'Criar'}
      aoConfirmar={() => aoSalvar(titulo)}
      aoFechar={aoFechar}
    >
      <Campo
        rotulo="Título"
        value={titulo}
        maxLength={LIMITES.tituloResumo}
        autoFocus
        onChange={(evento) => {
          definirTitulo(evento.target.value);
        }}
      />
    </Dialogo>
  );
}
