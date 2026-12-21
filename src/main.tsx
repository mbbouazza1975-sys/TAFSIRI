// Polices intégrées à l'appli (plus de Google Fonts) : disponibles hors-ligne et aucune adresse IP envoyée à Google (RGPD).
import '@fontsource/amiri-quran/400.css';
import '@fontsource/amiri/400.css';
import '@fontsource/amiri/400-italic.css';
import '@fontsource/amiri/700.css';
import '@fontsource/plus-jakarta-sans/400.css';
import '@fontsource/plus-jakarta-sans/500.css';
import '@fontsource/plus-jakarta-sans/600.css';
import '@fontsource/plus-jakarta-sans/700.css';
import '@fontsource/plus-jakarta-sans/800.css';
import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { runDataMigrations } from './services/storage';
import { checkWarshFont } from './fontCheck';

// Active la police Warsh seulement si elle s'affiche vraiment sur l'appareil (sinon Amiri)
checkWarshFont();

// Renumérotation Warsh des données enregistrées (une seule fois), avant le premier rendu
runDataMigrations().finally(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
});
