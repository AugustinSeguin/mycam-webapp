import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/features/auth/authContext";
import { FullScreenLoader } from "@/shared/ui/FullScreenLoader";

/** Page réservée aux utilisateurs connectés. */
export function ProtectedRoute({ children }: Readonly<{ children: ReactNode }>) {
  const { status } = useAuth();
  if (status === "loading") return <FullScreenLoader />;
  if (status === "anonymous") return <Navigate to="/" replace />;
  return children;
}

/** Page réservée aux visiteurs non connectés (écran de connexion). */
export function PublicOnlyRoute({ children }: Readonly<{ children: ReactNode }>) {
  const { status } = useAuth();
  if (status === "loading") return <FullScreenLoader />;
  if (status === "authenticated") return <Navigate to="/home" replace />;
  return children;
}
