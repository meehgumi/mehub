<script setup>
const props = defineProps({ matiere: Object, td: Object });
try {
  localStorage.setItem("hub:last", JSON.stringify(`${props.matiere.id}-${props.td.id}`));
} catch {
  /* sans stockage, pas de « Reprendre » */
}
</script>

<template>
  <iframe class="tdframe" :src="td.src" :title="`${matiere.titre} · ${td.titre}`"></iframe>
</template>
