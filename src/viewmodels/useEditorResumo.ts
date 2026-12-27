import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { repositorioResumos } from '@/repositories/resumos';
import {
  abrirTela,
  assinar,
  descartar,
  escrever,
  fecharTela,
  iniciar,
  lerRascunho,
  salvar,
} from './rascunhos';
import { mensagemDeErro } from './useConsulta';

/** Edição do texto de um resumo com salvamento automático. */
export function useEditorResumo(id: string) {
  const rascunho = useSyncExternalStore(
    assinar,
    useCallback(() => lerRascunho(id), [id]),
  );
  const [erroAoAbrir, definirErroAoAbrir] = useState<string>();

  useEffect(() => {
    abrirTela(id);
    if (!lerRascunho(id)) {
      repositorioResumos.obter(id).then(
        (resumo) => {
          if (resumo) iniciar(resumo);
          else {
            descartar(id);
            definirErroAoAbrir('Este item não existe mais.');
          }
        },
        (erro: unknown) => {
          definirErroAoAbrir(mensagemDeErro(erro));
        },
      );
    }
    return () => {
      void fecharTela(id);
    };
  }, [id]);

  return {
    rascunho,
    erroAoAbrir,
    escrever: (texto: string) => {
      escrever(id, texto);
    },
    salvarAgora: () => void salvar(id),
  };
}
