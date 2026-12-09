<script setup>
import { MATIERES } from "../data.js";
import { section } from "../sections.js";
import SecHead from "../components/SecHead.vue";
const s = section("revisions");
</script>

<template>
  <section>
    <SecHead :num="s.num" kicker="Toutes les matières" title="Révisions" />
    <div v-stagger.grid class="grid">
      <a v-for="(m, i) in MATIERES" :key="m.id" class="card" :class="m.theme" :style="{ '--i': i }" :href="'#' + m.id">
        <div class="deco" style="right:-30px;top:-30px;width:160px;height:160px;background:var(--acc);display:grid;place-items:center;font:700 84px/1 var(--f-body);color:var(--navy)">{{ m.glyph }}</div>
        <span class="tag">{{ m.tag }}</span>
        <h3 class="display">{{ m.titre }}</h3>
        <div class="meta"><span>{{ m.tds.length }} TD</span><span>→</span></div>
      </a>
      <div class="card empty" :style="{ '--i': MATIERES.length }"><div><b>+</b>Nouvelle matière<p class="hint" style="font-weight:400;margin:6px 0 0">Demande-la à Claude : une ligne dans <code>data.js</code>.</p></div></div>
    </div>
  </section>
</template>
