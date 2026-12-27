import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import '@/styles/global.css';
import { rotas } from './rotas';

const raiz = document.getElementById('raiz');
if (!raiz) throw new Error('Elemento #raiz ausente em index.html.');

createRoot(raiz).render(
  <StrictMode>
    <RouterProvider router={createBrowserRouter(rotas)} />
  </StrictMode>,
);
