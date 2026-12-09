<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from "vue";
import { route, resolve } from "./router.js";
import { wipeLabel } from "./sections.js";
import TopNav from "./components/TopNav.vue";
import Menu from "./views/Menu.vue";
import Aujourdhui from "./views/Aujourdhui.vue";
import Revisions from "./views/Revisions.vue";
import Projets from "./views/Projets.vue";
import Matiere from "./views/Matiere.vue";
import Td from "./views/Td.vue";

const VIEWS = { accueil: Menu, aujourdhui: Aujourdhui, revisions: Revisions, projets: Projets, matiere: Matiere, td: Td };

// La vue affichée suit la route avec un temps de retard : elle change sous le balayage.
const shown = ref(route.value);
const r = computed(() => resolve(shown.value));
const wipe = ref(null);
let timers = [];
const SWAP = 300;
const END = 640;

watch(route, (to) => {
  timers.forEach(clearTimeout);
  timers = [];
  const swap = () => {
    shown.value = to;
    window.scrollTo(0, 0);
  };
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return swap();
  wipe.value = { label: wipeLabel(to), key: Date.now() };
  timers.push(setTimeout(swap, SWAP), setTimeout(() => (wipe.value = null), END));
});

function onKey(e) {
  const tag = e.target?.tagName || "";
  if (e.key === "Escape" && shown.value !== "accueil" && !["INPUT", "TEXTAREA"].includes(tag)) location.hash = "accueil";
}
onMounted(() => window.addEventListener("keydown", onKey));
onUnmounted(() => window.removeEventListener("keydown", onKey));

const hints = computed(() =>
  shown.value === "accueil"
    ? [{ k: "↑↓", l: "Choisir" }, { k: "↵", l: "Ouvrir" }]
    : [{ k: "Échap", l: "Menu" }],
);
</script>

<template>
  <div class="app">
    <TopNav :current="shown" />
    <main :class="{ full: r.view === 'td', menu: r.view === 'accueil' }">
      <div :key="shown" class="screen">
        <component :is="VIEWS[r.view]" :matiere="r.matiere" :td="r.td" />
      </div>
    </main>
    <div v-if="r.view !== 'td'" class="hints" aria-hidden="true">
      <span v-for="h in hints" :key="h.k"><kbd>{{ h.k }}</kbd>{{ h.l }}</span>
    </div>
    <div v-if="wipe" :key="wipe.key" class="wipe" aria-hidden="true">
      <div class="band b1"></div>
      <div class="band b2"></div>
      <div v-scramble="wipe.label" class="txt"></div>
    </div>
  </div>
</template>
