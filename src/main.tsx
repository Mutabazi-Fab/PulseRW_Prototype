import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/inter';
import '@fontsource/ibm-plex-mono/500.css';
import '@fontsource/ibm-plex-mono/600.css';
import 'leaflet/dist/leaflet.css';
import './index.css';
import App from './App';
import { startSimulation } from './store/simulation';

// Start the 1-second simulation clock (moves ambulances, checks timers).
startSimulation();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
