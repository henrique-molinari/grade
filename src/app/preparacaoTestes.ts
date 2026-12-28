import '@testing-library/jest-dom/vitest';
import 'fake-indexeddb/auto';
import { cleanup, configure } from '@testing-library/react';
import { afterEach, beforeEach } from 'vitest';

// O jsdom não implementa a abertura do <dialog>.
if (typeof HTMLDialogElement !== 'undefined') {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
}

// As abas são carregadas sob demanda; com a máquina carregada, 1 s não basta.
configure({ asyncUtilTimeout: 10_000 });

// Testes de ambiente node não têm armazenamento.
beforeEach(async () => {
  if (!('localStorage' in globalThis)) return;
  const { entrarNosTestes } = await import('@/repositories/apoioTestesContas');
  entrarNosTestes();
});

afterEach(cleanup);
