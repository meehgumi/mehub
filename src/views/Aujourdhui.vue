<script setup>
import { computed, ref } from "vue";
import { daily, addTask, canWrite } from "../daily/store.js";
import { streak } from "../daily/logic.js";
import { section } from "../sections.js";
import SecHead from "../components/SecHead.vue";
import TaskList from "../components/TaskList.vue";
import HeatCal from "../components/HeatCal.vue";

const s = section("aujourdhui");
const now = computed(() => {
  const [y, m, d] = daily.today.split("-").map(Number);
  return new Date(y, m - 1, d, 12);
});
const dateTxt = computed(() => now.value.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" }));
const serie = computed(() => streak(daily.days, daily.tasks.map((t) => t.id), now.value));
const locked = computed(() => !canWrite());

const editing = ref(false);
const form = ref({ label: "", url: "" });
const formErr = ref("");
const submit = () => {
  formErr.value = addTask(form.value.label, form.value.url);
  if (!formErr.value) form.value = { label: "", url: "" };
};
</script>

<template>
  <section>
    <SecHead :num="s.num" :kicker="dateTxt" title="Aujourd'hui">
      <span class="streak" :title="`${serie} jour${serie > 1 ? 's' : ''} d'affilée avec tout fait`">Série <b v-count="serie"></b> j</span>
    </SecHead>

    <p v-if="daily.status === 'loading'" class="hint">Synchronisation…</p>
    <p v-else-if="daily.status === 'slow'" class="hint">La synchronisation tarde : ce que tu coches reste sur cet appareil pour l'instant.</p>
    <p v-else-if="daily.source === 'local'" class="hint">Enregistré sur cet appareil seulement.</p>
    <p v-if="daily.error" class="err" role="alert">{{ daily.error }}</p>

    <TaskList :editing="editing" />

    <div style="margin-top:16px">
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
  </section>
</template>
