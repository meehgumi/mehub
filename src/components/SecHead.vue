<script setup>
import DotGrid from "./DotGrid.vue";
defineProps({ num: String, kicker: String, title: String });
</script>

<template>
  <header class="sechead">
    <span class="num" aria-hidden="true">{{ num }}</span>
    <div>
      <div class="kick">{{ kicker }}</div>
      <h1 v-scramble="title"></h1>
    </div>
    <DotGrid class="secdots" :cols="10" :rows="3" />
    <slot />
  </header>
</template>
