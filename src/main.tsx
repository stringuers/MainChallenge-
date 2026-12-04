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

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
