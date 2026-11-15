import { useLayoutEffect } from 'react';
import { RouterProvider } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './api/queryClient.js';
import { I18nProvider } from './i18n/I18nProvider.jsx';
import { BootProvider } from './components/BootProvider.jsx';
import { ToastProvider } from './components/Toast.jsx';
import { router } from './router.jsx';

export default function App() {
  /* React has taken over the intro/gate: drop the static black cover from index.html */
  useLayoutEffect(() => {
    const cover = document.getElementById('boot-cover');
    if (cover && cover.parentNode) cover.parentNode.removeChild(cover);
  }, []);

  return (
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <I18nProvider>
          <BootProvider>
            <ToastProvider>
              <RouterProvider router={router} future={{ v7_startTransition: true }} />
            </ToastProvider>
          </BootProvider>
        </I18nProvider>
      </QueryClientProvider>
    </HelmetProvider>
  );
}
