<script setup>
import { computed } from "vue";
import { daily, toggle, removeTask, canWrite } from "../daily/store.js";
import { ask, play, dismiss } from "../daily/ask.js";
import DailyCard from "./DailyCard.vue";

defineProps({ editing: Boolean });
const doneSet = computed(() => new Set(daily.days[daily.today]?.done ?? []));
const locked = computed(() => !canWrite());
const onToggle = (id) => {
  toggle(id);
  dismiss(id);
};
</script>

<template>
  <div v-stagger class="today">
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
