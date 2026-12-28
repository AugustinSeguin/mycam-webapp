import { describe, expect, it } from "vitest";
import { newPasswordError, validatePasswordChange } from "@/features/account/passwordRules";

describe("newPasswordError", () => {
  it("indique combien de caractères manquent", () => {
    expect(newPasswordError("abcde")).toBe("Mot de passe trop court : 5 caractères sur 12 minimum (il en manque 7).");
    expect(newPasswordError("a")).toBe("Mot de passe trop court : 1 caractère sur 12 minimum (il en manque 11).");
  });

  it("refuse un mot de passe vide, fait d'espaces, trop long ou identique à l'actuel", () => {
    expect(newPasswordError("")).toBe("Saisissez un nouveau mot de passe.");
    expect(newPasswordError(" ".repeat(14))).toMatch(/uniquement d'espaces/);
    expect(newPasswordError("x".repeat(129))).toBe("Mot de passe trop long : 129 caractères, 128 maximum.");
    expect(newPasswordError("une longue phrase", "une longue phrase")).toMatch(/différent de l'actuel/);
  });

  it("accepte 12 à 128 caractères", () => {
    expect(newPasswordError("x".repeat(12))).toBeUndefined();
    expect(newPasswordError("x".repeat(128))).toBeUndefined();
  });
});

describe("validatePasswordChange", () => {
  it("signale chaque champ séparément", () => {
    expect(validatePasswordChange({ current: "", next: "court", confirmation: "autre" })).toEqual({
      current: "Saisissez votre mot de passe actuel.",
      next: "Mot de passe trop court : 5 caractères sur 12 minimum (il en manque 7).",
      confirmation: "Les deux saisies du nouveau mot de passe sont différentes.",
    });
  });

  it("ne renvoie rien quand tout est correct", () => {
    const next = "le chat dort au soleil";
    expect(validatePasswordChange({ current: "ancien mot de passe", next, confirmation: next })).toEqual({});
  });
});
