<script setup>
import { MATIERES } from "../data.js";
</script>

<template>
  <section>
    <div class="crumbs"><a href="#accueil">Accueil</a> / Révisions</div>
    <div class="pagehead"><h1 class="display">Révisions</h1><small>{{ MATIERES.length }} matière{{ MATIERES.length > 1 ? "s" : "" }}</small></div>
    <div class="grid">
      <a v-for="m in MATIERES" :key="m.id" class="card" :class="m.theme" :href="'#' + m.id">
        <div class="deco" style="right:-30px;top:-30px;width:160px;height:160px;background:var(--acc);display:grid;place-items:center;font:700 84px/1 var(--f-body);color:var(--navy)">{{ m.glyph }}</div>
        <span class="tag">{{ m.tag }}</span>
        <h3 class="display">{{ m.titre }}</h3>
        <div class="meta"><span>{{ m.tds.length }} TD</span><span>→</span></div>
      </a>
      <div class="card empty"><div><b>+</b>Nouvelle matière<p class="hint" style="font-weight:400;margin:6px 0 0">Demande-la à Claude : une ligne dans <code>data.js</code>.</p></div></div>
    </div>
  </section>
</template>
