import { MATIERES, PROJETS } from "./data.js";

const plural = (n, w) => `${n} ${w}${n > 1 ? "s" : ""}`;

// Entrées du menu principal, dans l'ordre ; num sert aux en-têtes de section.
export const SECTIONS = [
  { id: "aujourdhui", label: "Aujourd'hui", sub: "Rituels du jour" },
  { id: "revisions", label: "Révisions", sub: plural(MATIERES.length, "matière") },
  ...MATIERES.map((m) => ({ id: m.id, label: m.titre, sub: plural(m.tds.length, "TD"), matiere: m })),
  { id: "projets", label: "Projets", sub: plural(PROJETS.length, "projet") },
].map((s, i) => ({ ...s, num: String(i + 1).padStart(2, "0") }));

export const section = (id) => SECTIONS.find((s) => s.id === id);

// Texte du balayage pour une route (section, TD ou menu).
export function wipeLabel(route) {
  if (route === "accueil") return "Menu";
  const s = section(route);
  if (s) return s.label;
  for (const m of MATIERES) for (const t of m.tds) if (route === `${m.id}-${t.id}`) return `${m.titre} · TD ${t.num}`;
  return "";
}
