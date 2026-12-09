<script setup>
import { computed } from "vue";
import { daily } from "../daily/store.js";
import { dayKey, dayState } from "../daily/logic.js";

const WEEKS = 5;
const cells = computed(() => {
  const [y, m, d] = daily.today.split("-").map(Number);
  const today = new Date(y, m - 1, d, 12);
  const start = new Date(today);
  start.setDate(today.getDate() - ((today.getDay() + 6) % 7) - 7 * (WEEKS - 1)); // lundi, il y a 4 semaines
  const ids = daily.tasks.map((t) => t.id);
  return Array.from({ length: WEEKS * 7 }, (_, i) => {
    const c = new Date(start);
    c.setDate(start.getDate() + i);
    const k = dayKey(c);
    const future = c > today;
    const isToday = k === daily.today;
    const st = future ? "future" : dayState(daily.days[k], isToday ? ids : undefined);
    const label = c.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
    const txt = { full: "tout fait", part: "en partie", none: "rien", future: "à venir" }[st];
    return { k, cls: [st, { today: isToday }], title: `${label} : ${txt}` };
  });
});
</script>

<template>
  <div>
    <div v-stagger.grid class="cal" role="img" :aria-label="`Calendrier des ${WEEKS} dernières semaines`">
      <span v-for="c in cells" :key="c.k" :class="c.cls" :title="c.title"></span>
    </div>
  </div>
</template>
