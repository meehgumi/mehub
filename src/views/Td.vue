<script setup>
const props = defineProps({ matiere: Object, td: Object });
try {
  localStorage.setItem("hub:last", JSON.stringify(`${props.matiere.id}-${props.td.id}`));
} catch {
  /* sans stockage, pas de « Reprendre » */
}
</script>

<template>
  <section>
    <div class="crumbs"><a href="#accueil">Accueil</a> / <a href="#revisions">Révisions</a> / <a :href="'#' + matiere.id">{{ matiere.titre }}</a> / {{ td.titre }}</div>
    <iframe class="tdframe" :src="td.src" :title="`${matiere.titre} · ${td.titre}`"></iframe>
  </section>
</template>
