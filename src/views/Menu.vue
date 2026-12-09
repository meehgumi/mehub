<script setup>
import { computed, onMounted, onUnmounted, ref } from "vue";
import { SECTIONS } from "../sections.js";
import { PROJETS, MATIERES } from "../data.js";
import { daily } from "../daily/store.js";
import { streak } from "../daily/logic.js";
import Marquee from "../components/Marquee.vue";
import TaskList from "../components/TaskList.vue";
import DotGrid from "../components/DotGrid.vue";
import { animate, cleanInlineStyles, remove } from "animejs";
import { calm } from "../anim.js";

const read = (k) => {
  try {
    return JSON.parse(sessionStorage.getItem(k) || "null");
  } catch {
    return null;
  }
};
const start = read("hub:cursor");
const cursor = ref(Number.isInteger(start) && start < SECTIONS.length ? start : 0);
const setCursor = (i) => {
  cursor.value = i;
  try {
    sessionStorage.setItem("hub:cursor", String(i));
  } catch {
    /* curseur non mémorisé */
  }
};
const cur = computed(() => SECTIONS[cursor.value]);

// L'aperçu change de hauteur selon la section : on anime la hauteur au lieu d'un saut.
const pv = ref(null);
let h0 = 0;
// Pendant la sortie de l'ancien contenu, la hauteur reste figée (sinon le cadre saute).
function keepHeight() {
  const box = pv.value;
  if (!box || calm()) return;
  remove(box); // coupe une animation de hauteur en cours (navigation rapide)
  h0 = box.offsetHeight;
  box.style.height = h0 + "px";
}
function growTo() {
  const box = pv.value;
  if (!box || !h0) return;
  box.style.height = "";
  const h1 = box.offsetHeight;
  if (h0 === h1) return;
  animate(box, { height: [h0, h1], duration: 420, ease: "outQuart", onComplete: (a) => cleanInlineStyles(a) });
}
const open = (i) => {
  setCursor(i);
  location.hash = SECTIONS[i].id;
};

function onKey(e) {
  const tag = e.target?.tagName || "";
  if (["INPUT", "TEXTAREA"].includes(tag)) return;
  const n = SECTIONS.length;
  if (e.key === "ArrowDown") (e.preventDefault(), setCursor((cursor.value + 1) % n));
  else if (e.key === "ArrowUp") (e.preventDefault(), setCursor((cursor.value - 1 + n) % n));
  else if (e.key === "Enter" && !["A", "BUTTON"].includes(tag)) (e.preventDefault(), open(cursor.value));
  else if (/^[1-9]$/.test(e.key) && Number(e.key) <= n) open(Number(e.key) - 1);
}
onMounted(() => window.addEventListener("keydown", onKey));
onUnmounted(() => window.removeEventListener("keydown", onKey));

const now = computed(() => {
  const [y, m, d] = daily.today.split("-").map(Number);
  return new Date(y, m - 1, d, 12);
});
const dateTxt = computed(() => now.value.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }));
const doneSet = computed(() => new Set(daily.days[daily.today]?.done ?? []));
const serie = computed(() => streak(daily.days, daily.tasks.map((t) => t.id), now.value));
const words = computed(() => [
  dateTxt.value,
  `Série ${serie.value} j`,
  ...daily.tasks.map((t) => `${t.label} ${doneSet.value.has(t.id) ? "fait" : "à faire"}`),
  "Échap ramène au menu",
]);

let last = null;
try {
  last = JSON.parse(localStorage.getItem("hub:last") || "null");
} catch {
  last = null;
}
</script>

<template>
  <section class="menuscreen">
    <div class="slab" aria-hidden="true"></div>
    <div class="menuleft">
      <p class="kick">{{ dateTxt }}</p>
      <h1 v-split class="bigtitle">Le <span class="hl">Hub</span></h1>
      <nav v-stagger class="menu" aria-label="Menu principal">
        <a
          v-for="(s, i) in SECTIONS"
          :key="s.id"
          class="mi"
          :class="{ on: i === cursor }"
          :style="{ '--i': i }"
          :href="'#' + s.id"
          @mouseenter="setCursor(i)"
          @focus="setCursor(i)"
          @click="setCursor(i)"
        >
          <span class="num">{{ s.num }}</span>
          <span class="lbl">{{ s.label }}</span>
          <span class="sub">{{ s.sub }}</span>
        </a>
      </nav>
    </div>

    <aside ref="pv" class="preview" aria-live="polite">
      <DotGrid class="menudots" :cols="10" :rows="2" :pulse="cursor" />
      <Transition name="pv" mode="out-in" @before-leave="keepHeight" @enter="growTo">
        <div :key="cur.id">
          <p class="kick">{{ cur.num }} · Aperçu</p>
          <h2 class="pvtitle">{{ cur.label }}</h2>

          <template v-if="cur.id === 'aujourdhui'">
            <p class="pvline"><b v-count="doneSet.size"></b> / {{ daily.tasks.length }} fait aujourd'hui · série <b v-count="serie"></b> j</p>
            <TaskList compact />
          </template>

          <template v-else-if="cur.id === 'revisions'">
            <a v-for="m in MATIERES" :key="m.id" class="pvrow" :href="'#' + m.id"><span class="g">{{ m.glyph }}</span>{{ m.titre }}<small>{{ m.tds.length }} TD</small></a>
          </template>

          <template v-else-if="cur.matiere">
            <a v-for="t in cur.matiere.tds" :key="t.id" class="pvrow" :href="`#${cur.matiere.id}-${t.id}`">
              <span class="g">{{ t.num }}</span>{{ t.titre }}<small v-if="last === `${cur.matiere.id}-${t.id}`" class="tagnow">Reprendre</small>
            </a>
          </template>

          <template v-else-if="cur.id === 'projets'">
            <a v-for="p in PROJETS" :key="p.id" class="pvrow" href="#projets">{{ p.titre }}</a>
            <p v-if="!PROJETS.length" class="pvline">Aucun projet pour l'instant. Donne à Claude un nom et des liens.</p>
          </template>

          <a class="pill go" :href="'#' + cur.id">Ouvrir {{ cur.label }} <span class="arr">→</span></a>
        </div>
      </Transition>
    </aside>

    <!-- Raccourcis posés dans la page, au-dessus du bandeau (en position fixe, ils le chevauchaient). -->
    <div class="hints onmenu" aria-hidden="true">
      <span><kbd>↑↓</kbd>Choisir</span><span><kbd>↵</kbd>Ouvrir</span>
    </div>
    <Marquee class="menumarquee" :words="words" />
  </section>
</template>
