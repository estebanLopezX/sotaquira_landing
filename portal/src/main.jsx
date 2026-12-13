import React from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider } from '@emotion/react';
import '@fontsource/figtree/latin-400.css';
import '@fontsource/figtree/latin-500.css';
import '@fontsource/figtree/latin-600.css';
import '@fontsource/figtree/latin-700.css';
import '@fontsource/young-serif/latin-400.css';
import '@fontsource/caveat/latin-600.css';
import '@fontsource/playfair-display/latin-700-italic.css';
import '@/styles/fonts/archivo.css';
import { theme } from '@/styles/theme';
import GlobalStyles from '@/styles/GlobalStyles';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <GlobalStyles />
      <App />
    </ThemeProvider>
  </React.StrictMode>,
);
