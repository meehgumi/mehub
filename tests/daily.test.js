import { describe, it, expect } from "vitest";
import { dayKey, streak, isHttps, dayState } from "../src/daily/logic.js";

const D = (y, m, d) => new Date(y, m - 1, d, 12);
const ids = ["a", "b"];
const F = { done: ["a", "b"], of: ["a", "b"] };

describe("dayKey", () => {
  it("utilise la date locale, pas UTC", () => expect(dayKey(new Date(2026, 11, 9, 23, 30))).toBe("2026-12-09"));
  it("complète les zéros", () => expect(dayKey(new Date(2026, 0, 5))).toBe("2026-01-05"));
});

describe("streak", () => {
  it("aujourd'hui vide : compte jusqu'à hier", () => {
    expect(streak({ "2026-12-06": F, "2026-12-07": F, "2026-12-08": F }, ids, D(2026, 12, 9))).toBe(3);
  });
  it("aujourd'hui complet : compte aujourd'hui", () => {
    expect(streak({ "2026-12-06": F, "2026-12-07": F, "2026-12-08": F, "2026-12-09": { done: ["a", "b"] } }, ids, D(2026, 12, 9))).toBe(4);
  });
  it("aujourd'hui jugé sur les tâches actuelles", () => {
    expect(streak({ "2026-12-09": { done: ["a"], of: ["a"] } }, ids, D(2026, 12, 9))).toBe(0);
  });
  it("un trou casse la série", () => {
    expect(streak({ "2026-12-05": F, "2026-12-07": { done: ["a"], of: ids }, "2026-12-08": F }, ids, D(2026, 12, 9))).toBe(1);
  });
  it("ajouter une tâche ne casse pas les jours passés", () => {
    expect(streak({ "2026-12-07": { done: ["a"], of: ["a"] }, "2026-12-08": { done: ["a"], of: ["a"] } }, ["a", "c"], D(2026, 12, 9))).toBe(2);
  });
  it("supprimer une tâche ne casse pas les jours passés", () => {
    expect(streak({ "2026-12-08": { done: ["a", "zzz"], of: ["a", "zzz"] } }, ["a"], D(2026, 12, 9))).toBe(1);
  });
  it("aucune tâche : série 0", () => expect(streak({}, [], D(2026, 12, 9))).toBe(0));
  it("traverse un changement de mois", () => {
    expect(streak({ "2026-11-30": F, "2026-12-01": F }, ids, D(2026, 12, 2))).toBe(2);
  });
});

describe("dayState", () => {
  it("full / part / none", () => {
    expect(dayState(F)).toBe("full");
    expect(dayState({ done: ["a"], of: ids })).toBe("part");
    expect(dayState({ done: [], of: ids })).toBe("none");
    expect(dayState(undefined)).toBe("none");
    expect(dayState({ done: ["a"], of: [] })).toBe("none");
  });
  it("of par défaut = ids fournis", () => expect(dayState({ done: ["a"] }, ["a", "b"])).toBe("part"));
});

describe("isHttps", () => {
  it("accepte https", () => expect(isHttps("https://wordle.louan.me/")).toBe(true));
  it("refuse javascript:", () => expect(isHttps("javascript:alert(1)")).toBe(false));
  it("refuse http", () => expect(isHttps("http://x.fr")).toBe(false));
  it("refuse vide", () => expect(isHttps("")).toBe(false));
});
