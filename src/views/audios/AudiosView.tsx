import { useEffect, useRef, useState } from 'react';
import { useOutletContext } from 'react-router';
import type { Audio } from '@/models/audio';
import type { Materia } from '@/models/materia';
import { LIMITES } from '@/models/validacao';
import { useAudios } from '@/viewmodels/useAudios';
import botoes from '@/views/comum/Botao.module.css';
import { Campo } from '@/views/comum/Campo';
import { Dialogo } from '@/views/comum/Dialogo';
import lista from '@/views/comum/Lista.module.css';
import { Mensagem } from '@/views/comum/Mensagem';
import { RegistrosInvalidos } from '@/views/comum/RegistrosInvalidos';
import estilos from './Audios.module.css';

interface Janela {
  tipo: 'renomear' | 'excluir';
  audio: Audio;
}

const tempo = (segundos: number) => {
  const total = Math.round(segundos);
  const doisDigitos = (n: number) => String(n).padStart(2, '0');
  const horas = Math.floor(total / 3600);
  const resto = `${doisDigitos(Math.floor(total / 60) % 60)}:${doisDigitos(total % 60)}`;
  return horas > 0 ? `${String(horas)}:${resto}` : resto;
};

const megas = (bytes: number) =>
  `${(bytes / 1024 / 1024).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} MB`;

export function AudiosView() {
  const materia = useOutletContext<Materia>();
  const audiosDaMateria = useAudios(materia.id);
  const { audios, invalidos, usado, pertoDoLimite, erro, falha, gravador } = audiosDaMateria;
  const { iniciar, parar, salvarDeNovo, descartar, renomear, excluir } = audiosDaMateria;
  const [janela, definirJanela] = useState<Janela>();
  const fechar = () => {
    definirJanela(undefined);
  };

  if (erro) return <Mensagem titulo="Não foi possível abrir os áudios.">{erro}</Mensagem>;
  if (!audios) return <p>Carregando…</p>;

  const gravando = gravador.fase === 'gravando';

  return (
    <>
      {falha && (
        <p role="alert" className={lista.alerta}>
          {falha}
        </p>
      )}
      <RegistrosInvalidos quantidade={invalidos} aoApagar={audiosDaMateria.apagarInvalidos} />
      {gravador.erro && (
        <p role="alert" className={lista.alerta}>
          {gravador.erro}
        </p>
      )}
      {gravador.naoSalvo && (
        <div className={lista.alerta}>
          <p>Há uma gravação que ainda não foi salva.</p>
          <button type="button" className={botoes.principal} onClick={salvarDeNovo}>
            Tentar salvar de novo
          </button>
          <button type="button" className={botoes.secundario} onClick={descartar}>
            Descartar gravação
          </button>
        </div>
      )}
      <div className={estilos.gravador}>
        {/* Um só botão, para o foco não se perder ao começar e ao parar. */}
        <button
          type="button"
          className={botoes.principal}
          aria-disabled={gravador.fase === 'pedindo' || gravador.fase === 'salvando'}
          disabled={gravador.naoSalvo !== null}
          onClick={gravando ? parar : iniciar}
        >
          {gravando ? 'Parar e salvar' : 'Gravar áudio'}
        </button>
        <p role="status">
          {gravador.fase === 'pedindo' && 'Aguardando o microfone…'}
          {gravando && 'Gravando.'}
          {gravador.fase === 'salvando' && 'Salvando…'}
          {gravador.aviso && ` ${gravador.aviso}`}
        </p>
        {gravando && <p>Tempo gravado: {tempo(gravador.segundos)}</p>}
      </div>
      <p className={estilos.uso}>
        Áudios guardados (todas as matérias): {megas(usado)} de {megas(LIMITES.bytesAudioTotal)}.
      </p>
      {pertoDoLimite && (
        <p role="alert" className={lista.alerta}>
          O espaço para áudios está quase no limite. Exclua os que não usa mais.
        </p>
      )}
      {audios.length === 0 ? (
        <p>Nenhum áudio nesta matéria.</p>
      ) : (
        <ul className={estilos.lista}>
          {audios.map((audio) => (
            <li key={audio.id} className={estilos.audio}>
              <h2>{audio.nome}</h2>
              <p className={estilos.uso}>
                {tempo(audio.duracao)} · {megas(audio.tamanho)}
              </p>
              <Reprodutor nome={audio.nome} blob={audio.blob} />
              <div className={estilos.acoes}>
                <button
                  type="button"
                  className={botoes.secundario}
                  aria-label={`Renomear ${audio.nome}`}
                  onClick={() => {
                    definirJanela({ tipo: 'renomear', audio });
                  }}
                >
                  Renomear
                </button>
                <button
                  type="button"
                  className={botoes.secundario}
                  aria-label={`Excluir ${audio.nome}`}
                  onClick={() => {
                    definirJanela({ tipo: 'excluir', audio });
                  }}
                >
                  Excluir
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {janela?.tipo === 'renomear' && (
        <Renomear
          audio={janela.audio}
          aoSalvar={(nome) => renomear(janela.audio.id, nome)}
          aoFechar={fechar}
        />
      )}
      {janela?.tipo === 'excluir' && (
        <Dialogo
          titulo="Excluir áudio?"
          confirmar="Excluir"
          aoConfirmar={() => excluir(janela.audio.id)}
          aoFechar={fechar}
        >
          <p>“{janela.audio.nome}” será excluído. Não dá para desfazer.</p>
        </Dialogo>
      )}
    </>
  );
}

function Reprodutor({ nome, blob }: { nome: string; blob: Blob }) {
  const ref = useRef<HTMLAudioElement>(null);
  useEffect(() => {
    const audio = ref.current;
    const endereco = URL.createObjectURL(blob);
    if (audio) audio.src = endereco;
    return () => {
      audio?.removeAttribute('src');
      URL.revokeObjectURL(endereco);
    };
  }, [blob]);
  return <audio ref={ref} controls preload="metadata" aria-label={`Ouvir ${nome}`} />;
}

function Renomear({
  audio,
  aoSalvar,
  aoFechar,
}: {
  audio: Audio;
  aoSalvar: (nome: string) => Promise<string | null>;
  aoFechar: () => void;
}) {
  const [nome, definirNome] = useState(audio.nome);
  return (
    <Dialogo
      titulo="Renomear áudio"
      confirmar="Salvar"
      aoConfirmar={() => aoSalvar(nome)}
      aoFechar={aoFechar}
    >
      <Campo
        rotulo="Nome"
        value={nome}
        maxLength={LIMITES.nomeAudio}
        autoFocus
        onChange={(evento) => {
          definirNome(evento.target.value);
        }}
      />
    </Dialogo>
  );
}
