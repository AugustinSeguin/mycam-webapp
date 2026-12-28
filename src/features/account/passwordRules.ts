/**
 * Règles du nouveau mot de passe : les mêmes que l'API (`passwordPolicy`), vérifiées avant l'envoi
 * pour donner un message précis, champ par champ. La longueur est comptée comme l'API (`string.length`).
 */
export const PASSWORD_MIN_LENGTH = 12;
export const PASSWORD_MAX_LENGTH = 128;

export interface PasswordChange {
  current: string;
  next: string;
  confirmation: string;
}

export type PasswordErrors = Partial<Record<keyof PasswordChange, string>>;

const plural = (count: number, word: string) => `${count} ${word}${count > 1 ? "s" : ""}`;

export function newPasswordError(next: string, current = ""): string | undefined {
  if (next.length === 0) return "Saisissez un nouveau mot de passe.";
  if (next.trim().length === 0) return "Le mot de passe ne peut pas être composé uniquement d'espaces.";
  if (next.length < PASSWORD_MIN_LENGTH) {
    const missing = PASSWORD_MIN_LENGTH - next.length;
    return `Mot de passe trop court : ${plural(next.length, "caractère")} sur ${PASSWORD_MIN_LENGTH} minimum (il en manque ${missing}).`;
  }
  if (next.length > PASSWORD_MAX_LENGTH) {
    return `Mot de passe trop long : ${next.length} caractères, ${PASSWORD_MAX_LENGTH} maximum.`;
  }
  if (current && next === current) return "Le nouveau mot de passe doit être différent de l'actuel.";
  return undefined;
}

export function validatePasswordChange({ current, next, confirmation }: PasswordChange): PasswordErrors {
  const errors: PasswordErrors = {};
  if (current.length === 0) errors.current = "Saisissez votre mot de passe actuel.";
  const nextError = newPasswordError(next, current);
  if (nextError) errors.next = nextError;
  if (confirmation.length === 0) errors.confirmation = "Saisissez à nouveau le nouveau mot de passe.";
  else if (confirmation !== next) errors.confirmation = "Les deux saisies du nouveau mot de passe sont différentes.";
  return errors;
}

export const hasErrors = (errors: PasswordErrors): boolean => Object.keys(errors).length > 0;
