<script setup>
import { SECTIONS } from "../sections.js";
const props = defineProps({ current: String });
const on = (id) => props.current === id || props.current.startsWith(id + "-");
</script>

<template>
  <nav class="side" aria-label="Navigation du hub">
    <a class="logo" href="#accueil" :aria-current="current === 'accueil' ? 'page' : null"><i></i>Le Hub</a>
    <a v-for="s in SECTIONS" :key="s.id" class="nav" :class="s.matiere?.theme" :href="'#' + s.id" :aria-current="on(s.id) ? 'page' : null">
      <span v-if="s.matiere" class="dot"></span>{{ s.label }}
    </a>
  </nav>
</template>
