// Logique pure des tâches du jour. Un jour = { done: [ids faits], of: [ids des tâches ce jour-là] }.

// Date locale (jamais toISOString : 23h30 à Paris reste le même jour).
export function dayKey(d) {
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

// 'full' si toutes les tâches du jour sont faites, 'part' si certaines, sinon 'none'.
// `ids` remplace `of` quand il est fourni (aujourd'hui se juge sur la liste actuelle).
export function dayState(entry, ids) {
  const of = ids ?? entry?.of ?? [];
  const done = new Set(entry?.done ?? []);
  const n = of.filter((id) => done.has(id)).length;
  if (!of.length || !n) return "none";
  return n === of.length ? "full" : "part";
}

// Jours complets consécutifs. Aujourd'hui compte seulement s'il est complet, sinon on part d'hier.
export function streak(days, ids, today) {
  if (!ids.length) return 0;
  const d = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 12);
  const t = dayKey(d);
  const full = (k) => dayState(days[k], k === t ? ids : undefined) === "full";
  if (!full(t)) d.setDate(d.getDate() - 1);
  let n = 0;
  while (full(dayKey(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

export const isHttps = (url) => /^https:\/\/[^\s]+$/i.test(String(url ?? "").trim());
