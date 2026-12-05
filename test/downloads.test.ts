import { describe, expect, it } from "vitest";
import { toFileNamePrefix } from "../src/features/stream/downloads";

describe("toFileNamePrefix", () => {
  it("produit un nom de fichier sûr", () => {
    expect(toFileNamePrefix("Caméra du Salon !")).toBe("camera-du-salon");
    expect(toFileNamePrefix("###")).toBe("camera");
  });
});
