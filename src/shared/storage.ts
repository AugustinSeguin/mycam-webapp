/**
 * Données locales NON sensibles (aucun jeton) : cache de la liste des caméras pour l'affichage hors ligne.
 * Toutes les clés passent par ici pour pouvoir être purgées d'un coup à la déconnexion.
 */
const KEYS = { cameras: "cameras", pushPromptDismissed: "pushPromptDismissed" } as const;
/** Anciennes versions : jeton et utilisateur en localStorage (supprimés à la première occasion). */
const LEGACY_KEYS = ["token", "user"];

export const storage = {
  read<T>(key: keyof typeof KEYS, fallback: T): T {
    try {
      const raw = localStorage.getItem(KEYS[key]);
      return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
      return fallback;
    }
  },

  write(key: keyof typeof KEYS, value: unknown): void {
    try {
      localStorage.setItem(KEYS[key], JSON.stringify(value));
    } catch {
      // stockage indisponible (navigation privée, quota) : le cache est facultatif
    }
  },
};

export const clearLocalData = (): void => {
  try {
    [...Object.values(KEYS), ...LEGACY_KEYS].forEach((key) => localStorage.removeItem(key));
  } catch {
    // rien à nettoyer
  }
};
