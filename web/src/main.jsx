import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { queryClient } from './api/queryClient.js';
import { brandsQuery, carsQuery, statsQuery } from './api/hooks.js';
import { runI18nCheck } from './i18n/check.js';
import sq from './i18n/sq.js';
import en from './i18n/en.js';
import './styles/index.css';

/* the app has mounted: cancel the 8s fail-safe of the pre-paint guard */
if (window.__automkBootTimer) {
  clearTimeout(window.__automkBootTimer);
  window.__automkBootTimer = 0;
}

/* Helmet manages these from now on; index.html keeps them only for crawlers without JS */
document.querySelectorAll('[data-default]').forEach(node => node.parentNode.removeChild(node));

runI18nCheck({ sq, en });

/* start the data in parallel with the intro (the intro never waits for it) */
queryClient.prefetchQuery(brandsQuery());
queryClient.prefetchQuery(carsQuery({}));
queryClient.prefetchQuery(statsQuery());

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
