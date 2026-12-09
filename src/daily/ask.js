import { reactive } from "vue";
import { daily } from "./store.js";

// « Fait ? » : après « Jouer », la carte le demande au retour sur l'onglet.
export const ask = reactive({ launched: new Set(), asking: new Set() });
export const play = (id) => ask.launched.add(id);
export function dismiss(id) {
  ask.launched.delete(id);
  ask.asking.delete(id);
}
if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "visible") return;
    const done = new Set(daily.days[daily.today]?.done ?? []);
    ask.asking = new Set([...ask.launched].filter((id) => !done.has(id)));
  });
}
