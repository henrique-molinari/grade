import { useEffect } from 'react';

export function useTituloPagina(titulo?: string): void {
  useEffect(() => {
    document.title = titulo ? `${titulo} | Grade` : 'Grade';
  }, [titulo]);
}
