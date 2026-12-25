import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { pushManager } from "@/features/push/pushManager";
import { ApiError, SESSION_EXPIRED_EVENT } from "@/shared/api/httpClient";
import { clearLocalData } from "@/shared/storage";
import { authApi, type User } from "./authApi";
import { AuthContext, type AuthStatus } from "./authContext";

/**
 * Source de vérité de la session : le serveur (`/auth/me`), pas la présence d'un jeton local.
 * Une session expirée (évènement émis par le client HTTP sur 401) ramène à l'écran de connexion.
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
      .catch((error: unknown) => {
        if (error instanceof ApiError && error.status === 401) clearLocalData();
        setStatus("anonymous");
      });

    window.addEventListener(SESSION_EXPIRED_EVENT, signOutLocally);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, signOutLocally);
  }, [signOutLocally]);

  const login = useCallback(async (email: string, password: string) => {
    setUser(await authApi.login(email, password));
    setStatus("authenticated");
  }, []);

  const logout = useCallback(async () => {
    try {
      await pushManager.forgetThisDevice(); // tant que la session existe encore côté serveur
      await authApi.logout();
    } finally {
      signOutLocally();
    }
  }, [signOutLocally]);

  const value = useMemo(() => ({ status, user, login, logout }), [status, user, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
