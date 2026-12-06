import { describe, expect, it } from "vitest";
import { redirectTarget } from "../src/app/redirect";

describe("redirectTarget", () => {
  it("revient à la page demandée, paramètres compris", () => {
    expect(redirectTarget({ from: { pathname: "/add-camera", search: "?code=ABCD-1234" } })).toBe(
      "/add-camera?code=ABCD-1234",
    );
  });

  it("va à la liste des caméras sans page mémorisée", () => {
    expect(redirectTarget(null)).toBe("/home");
    expect(redirectTarget({ from: { pathname: "/", search: "" } })).toBe("/home");
  });

  it("refuse les adresses externes", () => {
    expect(redirectTarget({ from: { pathname: "//exemple.com", search: "" } })).toBe("/home");
    expect(redirectTarget({ from: { pathname: "https://exemple.com", search: "" } })).toBe("/home");
  });
});
