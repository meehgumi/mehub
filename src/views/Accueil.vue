<script setup>
import { computed, onMounted, onUnmounted, ref } from "vue";
import { daily, toggle, addTask, removeTask, canWrite } from "../daily/store.js";
import { streak } from "../daily/logic.js";
import DailyCard from "../components/DailyCard.vue";
import HeatCal from "../components/HeatCal.vue";
import { MATIERES, PROJETS } from "../data.js";

const now = computed(() => {
  const [y, m, d] = daily.today.split("-").map(Number);
  return new Date(y, m - 1, d, 12);
});
const weekday = computed(() => now.value.toLocaleDateString("fr-FR", { weekday: "long" }));
const dateTxt = computed(() => now.value.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }));
const doneSet = computed(() => new Set(daily.days[daily.today]?.done ?? []));
const nDone = computed(() => daily.tasks.filter((t) => doneSet.value.has(t.id)).length);
const serie = computed(() => streak(daily.days, daily.tasks.map((t) => t.id), now.value));
const locked = computed(() => !canWrite());

// « Fait ? » : demandé au retour sur l'onglet après avoir lancé un jeu.
const launched = ref(new Set());
const asking = ref(new Set());
const onVisible = () => {
  if (document.visibilityState === "visible") asking.value = new Set([...launched.value].filter((id) => !doneSet.value.has(id)));
};
onMounted(() => document.addEventListener("visibilitychange", onVisible));
onUnmounted(() => document.removeEventListener("visibilitychange", onVisible));
const play = (id) => launched.value.add(id);
const dismiss = (id) => {
  launched.value.delete(id);
  asking.value = new Set([...asking.value].filter((x) => x !== id));
};
const onToggle = (id) => {
  toggle(id);
  dismiss(id);
};

const editing = ref(false);
const form = ref({ label: "", url: "" });
const formErr = ref("");
const submit = () => {
  formErr.value = addTask(form.value.label, form.value.url);
  if (!formErr.value) form.value = { label: "", url: "" };
};

let last = null;
try {
  last = JSON.parse(localStorage.getItem("hub:last") || "null");
} catch {
  last = null;
}
const reprendre = MATIERES.flatMap((m) => m.tds.map((t) => ({ hash: `${m.id}-${t.id}`, m, t }))).find((x) => x.hash === last);
</script>

<template>
  <section>
    <div class="banner" style="background:var(--sand)">
      <div class="deco sun"></div>
      <h1 class="display">{{ weekday }}</h1>
      <p>{{ dateTxt }} · <span class="serif">{{ nDone }} sur {{ daily.tasks.length }} fait{{ nDone > 1 ? "s" : "" }}.</span></p>
    </div>

    <h2 class="display sec">
      Tâches du jour
      <span class="streak" :title="`${serie} jour${serie > 1 ? 's' : ''} d'affilée avec tout fait`">Série <b>{{ serie }}</b> j</span>
    </h2>
    <p v-if="daily.status === 'loading'" class="hint">Synchronisation…</p>
    <p v-else-if="daily.status === 'slow'" class="hint">La synchronisation tarde : ce que tu coches reste sur cet appareil pour l'instant.</p>
    <p v-else-if="daily.source === 'local'" class="hint">Enregistré sur cet appareil seulement.</p>
    <p v-if="daily.error" class="err" role="alert">{{ daily.error }}</p>

    <div class="today">
      <DailyCard
        v-for="t in daily.tasks"
        :key="t.id"
        :task="t"
        :done="doneSet.has(t.id)"
        :asking="asking.has(t.id)"
        :editing="editing"
        :locked="locked"
        @toggle="onToggle(t.id)"
        @play="play(t.id)"
        @dismiss="dismiss(t.id)"
        @remove="removeTask(t.id)"
      />
      <p v-if="!daily.tasks.length" class="hint">Aucune tâche. Ajoute ton premier rituel du jour.</p>
    </div>

    <div style="margin-top:14px;display:flex;gap:10px;flex-wrap:wrap">
      <button class="pill ghost" type="button" :aria-expanded="editing" @click="editing = !editing">{{ editing ? "Terminer" : "Modifier la liste" }}</button>
    </div>
    <form v-if="editing" class="addform" @submit.prevent="submit">
      <input v-model="form.label" aria-label="Nom de la tâche" placeholder="Nom (ex. Sutom)" maxlength="60" />
      <input v-model="form.url" aria-label="Lien de la tâche" placeholder="https://…" inputmode="url" />
      <button class="pill" type="submit" :disabled="locked">Ajouter</button>
      <p v-if="formErr" class="err" role="alert">{{ formErr }}</p>
    </form>

    <h2 class="display sec">Les 5 dernières semaines</h2>
    <div class="calwrap">
      <HeatCal />
      <div class="legend">
        <span><i style="background:var(--tang)"></i>Tout fait</span>
        <span><i style="background:#f6c08d"></i>En partie</span>
        <span><i style="background:var(--sand)"></i>Rien</span>
      </div>
    </div>

    <template v-if="reprendre">
      <h2 class="display sec">Reprendre</h2>
      <a class="row" :href="'#' + reprendre.hash">
        <span class="left"><span class="n">{{ reprendre.t.num }}</span><span>{{ reprendre.m.titre }} · {{ reprendre.t.titre }}<span class="sub">{{ reprendre.t.sous }}</span></span></span>
        <span class="pill">Continuer →</span>
      </a>
    </template>

    <h2 class="display sec">Raccourcis</h2>
    <div class="grid">
      <a class="card t-haskell" href="#revisions">
        <div class="deco" style="right:-30px;top:-30px;width:150px;height:150px;background:var(--tang)"></div>
        <span class="tag">Révisions</span>
        <h3 class="display">{{ MATIERES.length }} matière{{ MATIERES.length > 1 ? "s" : "" }}</h3>
        <div class="meta"><span>Voir les matières</span><span>→</span></div>
      </a>
      <a class="card t-forest" href="#projets">
        <div class="deco" style="right:-40px;bottom:-60px;width:180px;height:180px;background:var(--coral)"></div>
        <span class="tag">Projets</span>
        <h3 class="display">{{ PROJETS.length }} projet{{ PROJETS.length > 1 ? "s" : "" }}</h3>
        <div class="meta"><span>Voir les projets</span><span>→</span></div>
      </a>
    </div>
  </section>
</template>
