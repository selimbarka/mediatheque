import { describe, expect, test } from "vitest";
import { addDays, daysUntil, formatDate, formatDueIn, toIsoDate } from "./format";

describe("formatDate", () => {
  test("affiche une date ISO en toutes lettres", () => {
    expect(formatDate("2026-12-09")).toBe("9 décembre 2026");
  });
});

describe("daysUntil", () => {
  const today = new Date(2026, 11, 9, 15, 0);

  test("compte les jours jusqu'à une date future", () => {
    expect(daysUntil("2026-12-23", today)).toBe(14);
  });

  test("renvoie un nombre négatif pour une date passée", () => {
    expect(daysUntil("2026-12-04", today)).toBe(-5);
  });

  test("ne dépend pas de l'heure de la journée", () => {
    expect(daysUntil("2026-12-10", new Date(2026, 11, 9, 23, 30))).toBe(1);
  });
});

describe("formatDueIn", () => {
  const today = new Date(2026, 10, 25, 10, 0);

  test.each([
    ["2026-11-26", "demain"],
    ["2026-12-09", "dans 14 jours"],
    ["2026-11-22", "il y a 3 jours"],
  ])("%s donne « %s »", (date, expected) => {
    expect(formatDueIn(date, today)).toBe(expected);
  });
});

describe("addDays", () => {
  test("renvoie une nouvelle date sans modifier celle reçue", () => {
    const date = new Date(2026, 11, 9);
    const next = addDays(date, 21);
    expect(next).not.toBe(date);
    expect(toIsoDate(next)).toBe("2026-12-30");
    expect(toIsoDate(date)).toBe("2026-12-09");
  });
});

describe("toIsoDate", () => {
  test("utilise les composantes locales, même à 0 h 30", () => {
    expect(toIsoDate(new Date(2026, 0, 1, 0, 30))).toBe("2026-01-01");
  });
});
