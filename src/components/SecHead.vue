<script setup>
import DotGrid from "./DotGrid.vue";
defineProps({ num: String, kicker: String, title: String });
</script>

<template>
  <header class="sechead">
    <span v-scramble="num" class="num" aria-hidden="true"></span>
    <div>
      <div v-scramble="kicker" class="kick"></div>
      <h1 v-scramble="title"></h1>
    </div>
    <DotGrid class="secdots" :cols="10" :rows="3" />
    <slot />
  </header>
</template>
