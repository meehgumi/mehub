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
import Intro from "./components/Intro.vue";

const seen = () => {
  try {
    return sessionStorage.getItem("hub:intro") === "1";
  } catch {
    return false;
  }
};
// Une fois par session, pas pour un TD ouvert directement, pas si l'utilisateur limite les animations.
const intro = ref(!seen() && resolve(route.value).view !== "td" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const siteReady = ref(!intro.value);
function introDone() {
  intro.value = false;
  siteReady.value = true;
  try {
    sessionStorage.setItem("hub:intro", "1");
  } catch {
    /* rejouée à la prochaine visite */
  }
}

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

const hints = [{ k: "Échap", l: "Menu" }];
</script>

<template>
  <div class="app">
    <Intro v-if="intro" @covered="siteReady = true" @done="introDone" />
    <template v-if="siteReady">
    <TopNav :current="shown" />
    <main :class="{ full: r.view === 'td', menu: r.view === 'accueil' }">
      <div :key="shown" class="screen">
        <component :is="VIEWS[r.view]" :matiere="r.matiere" :td="r.td" />
      </div>
    </main>
    <div v-if="r.view !== 'td' && r.view !== 'accueil'" class="hints" aria-hidden="true">
      <span v-for="h in hints" :key="h.k"><kbd>{{ h.k }}</kbd>{{ h.l }}</span>
    </div>
    </template>
    <div v-if="wipe" :key="wipe.key" class="wipe" aria-hidden="true">
      <div class="band b1"></div>
      <div class="band b2"></div>
      <div class="txt">{{ wipe.label }}</div>
    </div>
  </div>
</template>
