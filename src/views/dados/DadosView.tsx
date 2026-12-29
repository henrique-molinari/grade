import { useState } from 'react';
import { type Analise, useCopia } from '@/viewmodels/useCopia';
import { ContaDaPessoa } from './ContaDaPessoa';
import { useTituloPagina } from '@/viewmodels/useTituloPagina';
import botoes from '@/views/comum/Botao.module.css';
import { Dialogo } from '@/views/comum/Dialogo';
import lista from '@/views/comum/Lista.module.css';
import estilos from './Dados.module.css';

function baixar(arquivo: Blob, nome: string) {
  const endereco = URL.createObjectURL(arquivo);
  const link = document.createElement('a');
  link.href = endereco;
  link.download = nome;
  link.click();
  // Só depois de o navegador começar a ler o endereço.
  setTimeout(() => {
    URL.revokeObjectURL(endereco);
  }, 60_000);
}

export function DadosView() {
  useTituloPagina('Seus dados');
  const { ocupado, aviso, erro, analise, exportar, analisar, importar, cancelar } = useCopia();

  return (
    <div className={estilos.pagina}>
      <h1>Seus dados</h1>
      <p>
        Suas matérias e materiais ficam só neste navegador. Guarde uma cópia para não perder o que
        já fez.
      </p>
      {erro && (
        <p role="alert" className={lista.alerta}>
          {erro}
        </p>
      )}
      <p role="status">{ocupado ? 'Aguarde…' : aviso}</p>
      <section className={estilos.secao} aria-labelledby="exportar">
        <h2 id="exportar">Exportar</h2>
        <p>Baixa um arquivo JSON com todas as matérias e materiais, inclusive os áudios.</p>
        <button
          type="button"
          className={botoes.principal}
          disabled={ocupado}
          onClick={() => {
            void exportar().then((copia) => {
              if (copia) baixar(copia.arquivo, copia.nome);
            });
          }}
        >
          Exportar todos os dados
        </button>
      </section>
      <section className={estilos.secao} aria-labelledby="importar">
        <h2 id="importar">Importar</h2>
        <p>Traz de volta um arquivo exportado. Nada é gravado antes de você confirmar.</p>
        <label className={estilos.arquivo}>
          Arquivo da cópia
          <input
            type="file"
            accept="application/json,.json"
            disabled={ocupado}
            onChange={(evento) => {
              const [arquivo] = evento.target.files ?? [];
              // Limpa para o mesmo arquivo poder ser escolhido de novo.
              evento.target.value = '';
              if (arquivo) void analisar(arquivo);
            }}
          />
        </label>
      </section>
      <ContaDaPessoa />
      {analise && <Confirmacao analise={analise} importar={importar} aoFechar={cancelar} />}
    </div>
  );
}

function Confirmacao({
  analise: { copia, existentes },
  importar,
  aoFechar,
}: {
  analise: Analise;
  importar: (substituir: boolean) => Promise<string | null>;
  aoFechar: () => void;
}) {
  const [substituir, definirSubstituir] = useState(false);
  const itens = [
    ['Matérias', copia.materias],
    ['Tarefas', copia.tarefas],
    ['Resumos', copia.resumos],
    ['Horários', copia.blocos],
    ['Questões', copia.questoes],
    ['Resultados', copia.tentativas],
    ['Áudios', copia.audios],
  ] as const;

  return (
    <Dialogo
      titulo="Importar esta cópia?"
      confirmar="Importar"
      aoConfirmar={() => importar(substituir)}
      aoFechar={aoFechar}
    >
      <ul>
        {itens.map(([rotulo, lista]) => (
          <li key={rotulo}>
            {rotulo}: {lista.length}
          </li>
        ))}
      </ul>
      {existentes === 0 ? (
        <p>Nenhum item do arquivo existe neste navegador.</p>
      ) : (
        <>
          <p>
            Itens do arquivo que já existem neste navegador: {existentes}. Sem marcar a opção, eles
            ficam como estão.
          </p>
          <label className={estilos.opcao}>
            <input
              type="checkbox"
              checked={substituir}
              onChange={(evento) => {
                definirSubstituir(evento.target.checked);
              }}
            />
            Substituir pela versão do arquivo (não dá para desfazer)
          </label>
        </>
      )}
    </Dialogo>
  );
}
