<script setup>
defineProps({ matiere: Object, td: Object });
</script>

<template>
  <section>
    <div class="crumbs"><a href="#accueil">Accueil</a> / <a href="#revisions">Révisions</a> / {{ matiere.titre }}</div>
    <div class="banner" :class="matiere.theme">
      <div class="deco vinyl"><span>{{ matiere.glyph }}</span></div>
      <h1 class="display acc">{{ matiere.titre }}</h1>
      <p>{{ matiere.tag }}</p>
    </div>
    <h2 class="display sec">TD</h2>
    <a v-for="t in matiere.tds" :key="t.id" class="row" :href="`#${matiere.id}-${t.id}`">
      <span class="left"><span class="n">{{ t.num }}</span><span>{{ t.titre }}<span class="sub">{{ t.sous }}</span></span></span>
      <span class="pill">Ouvrir →</span>
    </a>
  </section>
</template>
