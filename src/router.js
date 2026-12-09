import { ref } from "vue";
import { MATIERES } from "./data.js";

// La plateforme ne transmet que des #nom simples : pas de vue-router (#/chemin).
const BASE = ["accueil", "revisions", "projets"];
const KNOWN = new Set([...BASE, ...MATIERES.flatMap((m) => [m.id, ...m.tds.map((t) => `${m.id}-${t.id}`)])]);

export function parseHash(hash) {
  const name = (hash || "").replace(/^#/, "");
  return KNOWN.has(name) ? name : "accueil";
}

// Traduit un nom de vue en { view, matiere?, td? } pour App.vue.
export function resolve(name) {
  if (BASE.includes(name)) return { view: name };
  for (const m of MATIERES) {
    if (name === m.id) return { view: "matiere", matiere: m };
    const td = m.tds.find((t) => `${m.id}-${t.id}` === name);
    if (td) return { view: "td", matiere: m, td };
  }
  return { view: "accueil" };
}

export const route = ref(typeof location === "undefined" ? "accueil" : parseHash(location.hash));
if (typeof window !== "undefined") {
  window.addEventListener("hashchange", () => {
    route.value = parseHash(location.hash);
    window.scrollTo(0, 0);
  });
}
