import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

const SHOW_FOR_MS = 4000;

type ShowToast = (message: string) => void;

const Context = createContext<ShowToast>(() => {});

/** Shows one short message at the top right. It lives above the router so it survives page changes. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState('');
  const show = useCallback((next: string) => setMessage(next), []);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(''), SHOW_FOR_MS);
    return () => clearTimeout(timer);
  }, [message]);

  return (
    <Context.Provider value={show}>
      {children}
      {message && (
        <div role="status" className="notice fixed top-4 right-4 left-4 z-50 shadow-lg sm:left-auto sm:max-w-sm">
          {message}
        </div>
      )}
    </Context.Provider>
  );
}

export const useToast = () => useContext(Context);