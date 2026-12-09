<script setup>
defineProps({ words: Array });
</script>

<template>
  <div class="marquee" aria-hidden="true">
    <div class="marquee-track">
      <span v-for="(w, i) in [...words, ...words]" :key="i">{{ w }}<b> ✦ </b></span>
    </div>
  </div>
</template>
