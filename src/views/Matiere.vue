<script setup>
import { section } from "../sections.js";
import SecHead from "../components/SecHead.vue";
const props = defineProps({ matiere: Object, td: Object });
const s = section(props.matiere.id);
let last = null;
try {
  last = JSON.parse(localStorage.getItem("hub:last") || "null");
} catch {
  last = null;
}
</script>

<template>
  <section :class="matiere.theme">
    <SecHead :num="s.num" :kicker="matiere.tag" :title="matiere.titre">
      <div class="deco vinyl small" aria-hidden="true"><span>{{ matiere.glyph }}</span></div>
    </SecHead>
    <div class="stagger">
      <a v-for="(t, i) in matiere.tds" :key="t.id" class="row" :style="{ '--i': i }" :href="`#${matiere.id}-${t.id}`">
        <span class="left"><span class="n">{{ t.num }}</span><span>{{ t.titre }}<span class="sub">{{ t.sous }}</span></span></span>
        <span class="pill" :class="{ dark: last !== `${matiere.id}-${t.id}` }">{{ last === `${matiere.id}-${t.id}` ? "Reprendre" : "Ouvrir" }} <span class="arr">→</span></span>
      </a>
    </div>
  </section>
</template>
