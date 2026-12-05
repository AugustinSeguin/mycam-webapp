import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { authApi, clearLocalData, type User } from "../services/api.ts";
import { ApiError, SESSION_EXPIRED_EVENT } from "../services/http.ts";

type AuthStatus = "loading" | "authenticated" | "anonymous";

interface AuthContextValue {
  status: AuthStatus;
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * Source de vérité de la session : c'est le serveur (`/auth/me`) qui dit si l'on est connecté,
 * pas la présence d'un jeton en localStorage (audit M1 : expiration réellement prise en compte).
 */
export function AuthProvider({ children }: Readonly<{ children: ReactNode }>) {
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [user, setUser] = useState<User | null>(null);

  const signOutLocally = useCallback(() => {
    clearLocalData();
    setUser(null);
    setStatus("anonymous");
  }, []);

  useEffect(() => {
    authApi
      .me()
      .then((me) => {
        setUser(me);
        setStatus("authenticated");
      })
      .catch((error) => {
        if (error instanceof ApiError && error.status === 401) clearLocalData();
        setStatus("anonymous");
      });

    window.addEventListener(SESSION_EXPIRED_EVENT, signOutLocally);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, signOutLocally);
  }, [signOutLocally]);

  const login = useCallback(async (email: string, password: string) => {
    const loggedIn = await authApi.login(email, password);
    setUser(loggedIn);
    setStatus("authenticated");
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      signOutLocally();
    }
  }, [signOutLocally]);

  const value = useMemo(() => ({ status, user, login, logout }), [status, user, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth doit être utilisé dans <AuthProvider>");
  return context;
};
