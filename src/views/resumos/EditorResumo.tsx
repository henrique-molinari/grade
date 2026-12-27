import { LIMITES } from '@/models/validacao';
import { useEditorResumo } from '@/viewmodels/useEditorResumo';
import botoes from '@/views/comum/Botao.module.css';
import { AreaTexto } from '@/views/comum/Campo';
import lista from '@/views/comum/Lista.module.css';
import estilos from './Resumos.module.css';

const ESTADOS = {
  salvo: 'Salvo',
  pendente: 'Alterações não salvas',
  salvando: 'Salvando…',
  erro: 'Não salvo',
  conflito: 'Não salvo: alterado em outra aba',
};

/** Montado com key={id}: o campo nunca é recriado enquanto o mesmo resumo está aberto. */
export function EditorResumo({
  id,
  titulo,
  aoGuardarCopia,
}: {
  id: string;
  titulo: string;
  aoGuardarCopia: () => void;
}) {
  const { rascunho, erroAoAbrir, escrever, salvarAgora } = useEditorResumo(id);

  if (!rascunho) return erroAoAbrir ? <p role="alert">{erroAoAbrir}</p> : <p>Carregando…</p>;

  return (
    <>
      <AreaTexto
        rotulo={`Texto de ${titulo}`}
        rows={16}
        maxLength={LIMITES.textoResumo}
        value={rascunho.texto}
        onChange={(evento) => {
          escrever(evento.target.value);
        }}
      />
      <p role="status" className={estilos.estado}>
        {ESTADOS[rascunho.estado]}
      </p>
      {rascunho.estado === 'conflito' && (
        <div role="alert" className={lista.alerta}>
          <p>
            Este resumo foi alterado em outra aba. O texto acima é o seu e não substituiu o outro.
          </p>
          <button type="button" className={botoes.secundario} onClick={aoGuardarCopia}>
            Guardar o meu em uma cópia e ver o outro
          </button>
        </div>
      )}
      {rascunho.erro && (
        <div role="alert" className={lista.alerta}>
          <p>{rascunho.erro}</p>
          <button type="button" className={botoes.secundario} onClick={salvarAgora}>
            Tentar salvar de novo
          </button>
        </div>
      )}
    </>
  );
}
