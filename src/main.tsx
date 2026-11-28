import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router/dom';
import { router } from './routes';
import { CompareProvider } from './lib/compare';
import './styles/index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <CompareProvider>
      <RouterProvider router={router} />
    </CompareProvider>
  </StrictMode>,
);
