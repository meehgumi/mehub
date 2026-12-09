import { reactive } from "vue";
import { dayKey, isHttps } from "./logic.js";

// Tâches proposées tant que rien n'est enregistré (jamais écrites au chargement).
export const DEFAULT_TASKS = [
  { id: "wordle-en", label: "Wordle (EN)", url: "https://www.nytimes.com/games/wordle/index.html" },
  { id: "wordle-fr", label: "Wordle (FR)", url: "https://wordle.louan.me/" },
  { id: "krillion", label: "Krillion", url: "https://krillion.io/" },
];

const LS = { tasks: "hub:tasks", days: "hub:days" };
const lsGet = (k, d) => {
  try {
    const v = localStorage.getItem(k);
    return v ? JSON.parse(v) : d;
  } catch {
    return d;
  }
};
const lsSet = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {
    /* stockage indisponible : on garde l'état en mémoire */
  }
};

// Valeurs du db = données non fiables : on ne garde que ce qui a la bonne forme.
const cleanTasks = (list) =>
  (Array.isArray(list) ? list : [])
    .filter((t) => t && typeof t.id === "string" && typeof t.label === "string" && isHttps(t.url))
    .map((t) => ({ id: t.id, label: t.label.slice(0, 60), url: t.url }));
const cleanIds = (a) => (Array.isArray(a) ? a.filter((x) => typeof x === "string") : []);

const localTasks = lsGet(LS.tasks, null);
export const daily = reactive({
  tasks: localTasks ? cleanTasks(localTasks) : DEFAULT_TASKS.map((t) => ({ ...t })),
  days: lsGet(LS.days, {}),
  today: dayKey(new Date()),
  // 'local' : cet appareil seulement ; 'db' : synchronisé entre appareils
  source: "local",
  // 'loading' : écritures bloquées en attendant le db ; 'ok' ; 'slow' : db muet après 10 s
  status: "loading",
  error: "",
  readonly: false,
});

let db = null;
let base = "";
const chains = {};

// Une écriture à la fois par document ; fn lit l'état au moment où elle s'exécute.
function write(key, fn) {
  chains[key] = (chains[key] || Promise.resolve())
    .then(fn)
    .then(() => (daily.error = ""))
    .catch((e) => {
      if (e?.code === "invalid_argument" || e?.code === "not_granted") daily.readonly = true;
      daily.error = e?.code === "quota_exceeded" ? "Stockage plein : rien n'a été enregistré." : "Pas enregistré. Réessaie dans un instant.";
    });
}

function saveTasks() {
  const list = daily.tasks.map((t) => ({ ...t }));
  if (db) write("tasks", () => db.doc(base + "/tasks").set({ list }));
  else lsSet(LS.tasks, list);
}

function saveDay(k) {
  const e = daily.days[k];
  if (db) write("day:" + k, () => db.collection(base + "/lists/days").doc(k).set({ date: k, done: [...e.done], of: [...e.of] }));
  else lsSet(LS.days, daily.days);
}

export const canWrite = () => daily.status !== "loading" && !daily.readonly;

export function toggle(id) {
  if (!canWrite()) return;
  const k = daily.today;
  const done = new Set(daily.days[k]?.done ?? []);
  done.has(id) ? done.delete(id) : done.add(id);
  daily.days[k] = { done: [...done], of: daily.tasks.map((t) => t.id) };
  saveDay(k);
}

// Renvoie un message d'erreur, ou "" si la tâche est ajoutée.
export function addTask(label, url) {
  label = String(label ?? "").trim();
  url = String(url ?? "").trim();
  if (!label) return "Donne un nom à la tâche.";
  if (!isHttps(url)) return "Le lien doit commencer par https://";
  if (!canWrite()) return "Synchronisation en cours, réessaie dans un instant.";
  const id = label.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 24) + "-" + Date.now().toString(36);
  daily.tasks.push({ id, label: label.slice(0, 60), url });
  saveTasks();
  return "";
}

export function removeTask(id) {
  if (!canWrite()) return;
  daily.tasks = daily.tasks.filter((t) => t.id !== id);
  saveTasks();
}

function tick() {
  const k = dayKey(new Date());
  if (k !== daily.today) daily.today = k;
}

// Appelée une fois au démarrage. Sans runtime claude.ai (aperçu local) : localStorage.
export async function start() {
  tick();
  setInterval(tick, 60_000);
  document.addEventListener("visibilitychange", tick);

  if (typeof window.claude?.use !== "function") {
    daily.status = "ok";
    return;
  }
  // shortcut: si le db répond après ce délai, les coches faites entre-temps sur cet appareil sont remplacées par celles du db.
  const timer = setTimeout(() => {
    if (daily.source !== "db") daily.status = "slow";
  }, 10_000);
  try {
    const [d, u] = await Promise.all([window.claude.use("db"), window.claude.use("user")]);
    const uid = u ? await u.id() : null;
    if (!d || !uid) {
      clearTimeout(timer);
      daily.status = "ok";
      return;
    }
    db = d;
    base = "data/users/" + uid;
    let gotTasks = false;
    let gotDays = false;
    const ready = () => {
      if (gotTasks && gotDays) {
        clearTimeout(timer);
        daily.source = "db";
        daily.status = "ok";
      }
    };
    const fail = () => {
      clearTimeout(timer);
      daily.status = "ok";
      daily.error = "Synchronisation coupée : recharge la page.";
      daily.readonly = true;
    };
    db.doc(base + "/tasks").onSnapshot((s) => {
      if (s.exists) daily.tasks = cleanTasks(s.data().list);
      else if (!s.metadata.fromCache) daily.tasks = DEFAULT_TASKS.map((t) => ({ ...t }));
      if (!s.metadata.fromCache) (gotTasks = true), ready();
    }, fail);
    db.collection(base + "/lists/days")
      .orderBy("date", "desc")
      .limit(400)
      .onSnapshot((qs) => {
        const days = {};
        for (const doc of qs.docs) {
          const v = doc.data();
          days[doc.id] = { done: cleanIds(v.done), of: cleanIds(v.of) };
        }
        daily.days = days;
        if (!qs.metadata.fromCache) (gotDays = true), ready();
      }, fail);
  } catch {
    clearTimeout(timer);
    daily.status = "ok";
  }
}
