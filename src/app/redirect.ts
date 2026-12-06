import type { Location } from "react-router-dom";

/** Adresse demandée avant la redirection vers la connexion (ex. lien du QR code d'une étiquette). */
export interface RedirectState {
  from?: Pick<Location, "pathname" | "search">;
}

/** Destination après connexion : la page demandée si elle est interne, sinon la liste des caméras. */
export const redirectTarget = (state: unknown): string => {
  const from = (state as RedirectState | null)?.from;
  const path = from ? `${from.pathname}${from.search}` : "";
  // Chemin interne uniquement (« //exemple.com » serait une redirection ouverte).
  return path.startsWith("/") && !path.startsWith("//") && path !== "/" ? path : "/home";
};
