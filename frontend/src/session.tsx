import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import type { Session } from './types';

interface SessionContext {
  session: Session | null;
  signIn: (session: Session) => void;
  signOut: () => void;
}

const Context = createContext<SessionContext | null>(null);
const KEY = 'session';

function restore(): Session | null {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? 'null');
  } catch {
    return null;
  }
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(restore);

  const signIn = useCallback((next: Session) => {
    localStorage.setItem(KEY, JSON.stringify(next));
    setSession(next);
  }, []);

  const signOut = useCallback(() => {
    localStorage.removeItem(KEY);
    setSession(null);
  }, []);

  return <Context.Provider value={{ session, signIn, signOut }}>{children}</Context.Provider>;
}

export function useSession() {
  const context = useContext(Context);
  if (!context) throw new Error('useSession needs a SessionProvider');
  return context;
}
