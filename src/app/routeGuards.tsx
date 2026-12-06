import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/features/auth/authContext";
import { FullScreenLoader } from "@/shared/ui/FullScreenLoader";
import { redirectTarget, type RedirectState } from "./redirect";

/** Page réservée aux utilisateurs connectés ; mémorise l'adresse demandée pour y revenir après connexion. */
export function ProtectedRoute({ children }: Readonly<{ children: ReactNode }>) {
  const { status } = useAuth();
  const location = useLocation();
  if (status === "loading") return <FullScreenLoader />;
  if (status === "anonymous") {
    const state: RedirectState = { from: { pathname: location.pathname, search: location.search } };
    return <Navigate to="/" replace state={state} />;
  }
  return children;
}

/** Page réservée aux visiteurs non connectés (écran de connexion). */
export function PublicOnlyRoute({ children }: Readonly<{ children: ReactNode }>) {
  const { status } = useAuth();
  const location = useLocation();
  if (status === "loading") return <FullScreenLoader />;
  if (status === "authenticated") return <Navigate to={redirectTarget(location.state)} replace />;
  return children;
}
