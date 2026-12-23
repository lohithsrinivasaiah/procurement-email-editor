import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { TooltipProvider } from 'procurement-frontend-essentials';

import { App } from './app';
import './styles.css';

const root = document.getElementById('root');
if (root) {
  createRoot(root).render(
    <StrictMode>
      <TooltipProvider>
        <App />
      </TooltipProvider>
    </StrictMode>,
  );
}
