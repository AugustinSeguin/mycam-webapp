import { describe, expect, it } from "vitest";
import { dayLabel, groupByDay, offlineSinceLabel } from "../src/shared/format/dates";

const now = new Date(2026, 11, 6, 15, 0); // dimanche 6 décembre 2026, 15 h

describe("dayLabel", () => {
  it("nomme aujourd'hui et hier", () => {
    expect(dayLabel(new Date(2026, 11, 6, 0, 5), now)).toBe("Aujourd'hui");
    expect(dayLabel(new Date(2026, 11, 5, 23, 59), now)).toBe("Hier");
  });

  it("écrit le jour en toutes lettres au-delà", () => {
    expect(dayLabel(new Date(2026, 10, 30, 12), now)).toBe("Lundi 30 novembre");
  });
});

describe("offlineSinceLabel", () => {
  it("gère une caméra jamais connectée", () => {
    expect(offlineSinceLabel(null, now)).toBe("Pas encore connectée");
  });

  it("donne l'heure pour aujourd'hui, « hier » pour la veille, la date sinon", () => {
    expect(offlineSinceLabel(new Date(2026, 11, 6, 14, 32).toISOString(), now)).toBe("Hors ligne depuis 14:32");
    expect(offlineSinceLabel(new Date(2026, 11, 5, 9, 5).toISOString(), now)).toBe("Hors ligne depuis hier, 09:05");
    expect(offlineSinceLabel(new Date(2026, 10, 30, 9).toISOString(), now)).toBe("Hors ligne depuis le 30 nov.");
  });
});

describe("groupByDay", () => {
  it("regroupe des éléments consécutifs du même jour", () => {
    const items = [new Date(2026, 11, 6, 14), new Date(2026, 11, 6, 9), new Date(2026, 11, 5, 22)];
    const groups = groupByDay(items, (date) => date, now);
    expect(groups.map((group) => [group.label, group.items.length])).toEqual([
      ["Aujourd'hui", 2],
      ["Hier", 1],
    ]);
  });
});
