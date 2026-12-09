<script setup>
import { computed } from "vue";
import { route, resolve } from "./router.js";
import SideNav from "./components/SideNav.vue";
import Accueil from "./views/Accueil.vue";
import Revisions from "./views/Revisions.vue";
import Projets from "./views/Projets.vue";
import Matiere from "./views/Matiere.vue";
import Td from "./views/Td.vue";

const VIEWS = { accueil: Accueil, revisions: Revisions, projets: Projets, matiere: Matiere, td: Td };
const r = computed(() => resolve(route.value));
</script>

<template>
  <div class="app">
    <SideNav :current="route" />
    <main>
      <Transition name="vue" mode="out-in">
        <component :is="VIEWS[r.view]" :key="route" :matiere="r.matiere" :td="r.td" />
      </Transition>
    </main>
  </div>
</template>
