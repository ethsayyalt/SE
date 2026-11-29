import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { api, setInMemorySessionToken } from '../lib/api.ts';
import type { AuthUser, ThemeMode } from '../types/app.ts';

interface AuthContextValue {
  user: AuthUser | null;
  theme: ThemeMode;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (
    username: string,
    password: string,
    confirmPassword: string,
  ) => Promise<void>;
  logout: () => Promise<void>;
  setTheme: (nextTheme: ThemeMode) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function applyDocumentTheme(theme: ThemeMode): void {
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [theme, setThemeState] = useState<ThemeMode>('light');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    applyDocumentTheme(theme);
  }, [theme]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const session = await api.getSession();
        if (!active) return;
        if (session.authenticated && session.user && session.preferences) {
          setInMemorySessionToken(session.sessionToken ?? null);
          setUser(session.user);
          setThemeState(session.preferences.theme);
        } else {
          setInMemorySessionToken(null);
          setUser(null);
        }
      } catch (err) {
        if (!active) return;
        console.error('Session restore failed:', err);
        setInMemorySessionToken(null);
        setUser(null);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    const session = await api.login({ username, password });
    setInMemorySessionToken(session.sessionToken ?? null);
    setUser(session.user);
    setThemeState(session.preferences.theme);
  }, []);

  const register = useCallback(
    async (username: string, password: string, confirmPassword: string) => {
      const session = await api.register({
        username,
        password,
        confirmPassword,
      });
      setInMemorySessionToken(session.sessionToken ?? null);
      setUser(session.user);
      setThemeState(session.preferences.theme);
    },
    [],
  );

  const logout = useCallback(async () => {
    try {
      await api.logout();
    } finally {
      setInMemorySessionToken(null);
      setUser(null);
      setThemeState('light');
    }
  }, []);

  const setTheme = useCallback(
    async (nextTheme: ThemeMode) => {
      const previousTheme = theme;
      setThemeState(nextTheme);
      try {
        const updated = await api.updateTheme(nextTheme);
        setThemeState(updated.theme);
      } catch (err) {
        setThemeState(previousTheme);
        throw err;
      }
    },
    [theme],
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        theme,
        loading,
        login,
        register,
        logout,
        setTheme,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider.');
  }
  return ctx;
}
