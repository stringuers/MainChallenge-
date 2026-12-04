import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/newsreader/opsz.css';
import '@fontsource-variable/newsreader/opsz-italic.css';
import '@fontsource-variable/space-grotesk/wght.css';
import './styles/base.css';
import './styles/shell.css';
import './styles/views.css';
import './styles/exhibits.css';
import './styles/timeline.css';
import App from './App';
import { mountOfflineCrossing, registerPlatformServiceWorker } from './modules/humanity-crossing';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Hors ligne : le service worker garde tout le site sur l'appareil, et la traversée
// du tunnel (module Getlink / Eurotunnel) prend le relais dès que la connexion tombe.
registerPlatformServiceWorker();
mountOfflineCrossing();
