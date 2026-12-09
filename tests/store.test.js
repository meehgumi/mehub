import { describe, it, expect, beforeEach } from "vitest";
import { daily, addTask, toggle, removeTask, DEFAULT_TASKS } from "../src/daily/store.js";

beforeEach(() => {
  daily.tasks = DEFAULT_TASKS.map((t) => ({ ...t }));
  daily.days = {};
  daily.status = "ok";
  daily.readonly = false;
  daily.today = "2026-12-09";
});

describe("store local", () => {
  it("bloque les écritures pendant le chargement", () => {
    daily.status = "loading";
    toggle("wordle-fr");
    expect(daily.days["2026-12-09"]).toBeUndefined();
    expect(addTask("Sutom", "https://sutom.nocle.fr")).toMatch(/Synchronisation/);
  });
  it("toggle enregistre les tâches du jour dans of", () => {
    toggle("wordle-fr");
    expect(daily.days["2026-12-09"]).toEqual({ done: ["wordle-fr"], of: ["wordle-en", "wordle-fr", "krillion"] });
    toggle("wordle-fr");
    expect(daily.days["2026-12-09"].done).toEqual([]);
  });
  it("addTask refuse un lien non https", () => {
    expect(addTask("X", "javascript:alert(1)")).toMatch(/https/);
    expect(addTask("", "https://a.fr")).toMatch(/nom/);
    expect(daily.tasks).toHaveLength(3);
  });
  it("addTask puis removeTask", () => {
    expect(addTask("Sutom", "https://sutom.nocle.fr")).toBe("");
    expect(daily.tasks).toHaveLength(4);
    removeTask(daily.tasks[3].id);
    expect(daily.tasks).toHaveLength(3);
  });
});
