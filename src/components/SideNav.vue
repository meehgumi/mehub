<script setup>
import { MATIERES } from "../data.js";
const props = defineProps({ current: String });
const on = (name) => props.current === name || props.current.startsWith(name + "-");
</script>

<template>
  <nav class="side" aria-label="Navigation du hub">
    <a class="logo" href="#accueil"><i></i>Le Hub</a>
    <a class="nav" href="#accueil" :aria-current="on('accueil') ? 'page' : null">Aujourd'hui</a>
    <div class="grp">Révisions</div>
    <a class="nav" href="#revisions" :aria-current="on('revisions') ? 'page' : null">Toutes les matières</a>
    <a v-for="m in MATIERES" :key="m.id" class="nav sub" :class="m.theme" :href="'#' + m.id" :aria-current="on(m.id) ? 'page' : null">
      <span class="dot"></span>{{ m.titre }}
    </a>
    <div class="grp">Projets</div>
    <a class="nav" href="#projets" :aria-current="on('projets') ? 'page' : null">Tous les projets</a>
  </nav>
</template>
