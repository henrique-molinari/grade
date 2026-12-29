import { useRegisterSW } from 'virtual:pwa-register/react';

/** Registra o service worker e avisa quando há versão nova à espera. */
export function useAtualizacaoApp() {
  const {
    needRefresh: [haVersaoNova, definirHaVersaoNova],
    updateServiceWorker,
  } = useRegisterSW();

  return {
    haVersaoNova,
    atualizar: () => {
      void updateServiceWorker();
    },
    adiar: () => {
      definirHaVersaoNova(false);
    },
  };
}
