<script setup>
defineProps({ num: String, kicker: String, title: String });
</script>

<template>
  <header class="sechead">
    <span class="num" aria-hidden="true">{{ num }}</span>
    <div>
      <div class="kick">{{ kicker }}</div>
      <h1>{{ title }}</h1>
    </div>
    <slot />
  </header>
</template>
