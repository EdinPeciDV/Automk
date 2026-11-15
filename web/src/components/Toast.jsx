import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

const ToastContext = createContext(() => {});

/** Polite toasts (aria-live) for small confirmations: saved, copied, compare full… */
export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const timer = useRef(0);

  const show = useCallback(message => {
    window.clearTimeout(timer.current);
    setToast({ message, id: Date.now() });
    timer.current = window.setTimeout(() => setToast(null), 2800);
  }, []);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-[calc(96px+env(safe-area-inset-bottom))] z-lightbox flex justify-center px-4 tablet:bottom-8"
      >
        {toast && (
          <div key={toast.id} className="toast-in rounded-pill border border-border-strong bg-surface-2/95 px-5 py-3 text-sm text-text shadow-2xl backdrop-blur">
            {toast.message}
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
