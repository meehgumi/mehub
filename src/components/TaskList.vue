<script setup>
import { computed } from "vue";
import { daily, toggle, removeTask, canWrite } from "../daily/store.js";
import { ask, play, dismiss } from "../daily/ask.js";
import DailyCard from "./DailyCard.vue";

defineProps({ editing: Boolean, compact: Boolean });
const doneSet = computed(() => new Set(daily.days[daily.today]?.done ?? []));
const locked = computed(() => !canWrite());
const onToggle = (id) => {
  toggle(id);
  dismiss(id);
};
</script>

<template>
  <!-- Version lignes pour l'aperçu du menu : même hauteur que les autres aperçus. -->
  <div v-if="compact" v-stagger.up class="tlist">
    <div v-for="t in daily.tasks" :key="t.id" class="trow" :class="{ done: doneSet.has(t.id) }">
      <button
        v-pop
        class="check sm"
        type="button"
        :disabled="locked"
        :aria-pressed="doneSet.has(t.id)"
        :aria-label="(doneSet.has(t.id) ? 'Marquer non fait : ' : 'Marquer fait : ') + t.label"
        @click="onToggle(t.id)"
      >{{ doneSet.has(t.id) ? "✓" : "" }}</button>
      <span class="tl">{{ t.label }}</span>
      <small v-if="ask.asking.has(t.id) && !doneSet.has(t.id)" class="tagnow">Fait ?</small>
      <a class="pill sm" :class="{ dark: !doneSet.has(t.id) }" :href="t.url" target="_blank" rel="noopener" @click="play(t.id)">{{ doneSet.has(t.id) ? "Rouvrir" : "Jouer" }} <span class="arr ne">↗</span></a>
    </div>
    <p v-if="!daily.tasks.length" class="pvline">Aucune tâche pour l'instant.</p>
  </div>
  <div v-else v-stagger class="today">
    <DailyCard
      v-for="(t, i) in daily.tasks"
      :key="t.id"
      :style="{ '--i': i }"
      :task="t"
      :done="doneSet.has(t.id)"
      :asking="ask.asking.has(t.id)"
      :editing="editing"
      :locked="locked"
      @toggle="onToggle(t.id)"
      @play="play(t.id)"
      @dismiss="dismiss(t.id)"
      @remove="removeTask(t.id)"
    />
    <p v-if="!daily.tasks.length" class="hint">Aucune tâche. Ajoute ton premier rituel du jour.</p>
  </div>
</template>
