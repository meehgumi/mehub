<script setup>
// Grille de points qui ondule (vague anime.js) : à l'apparition, au clic, et quand `pulse` change.
import { onMounted, ref, watch } from "vue";
import { ripple } from "../anim.js";

const props = defineProps({ cols: { type: Number, default: 12 }, rows: { type: Number, default: 6 }, pulse: null });
const box = ref(null);
const dots = () => (box.value ? [...box.value.children] : []);
const wave = (from) => ripple(dots(), props.cols, props.rows, from);

onMounted(() => setTimeout(() => wave(0), 250));
watch(() => props.pulse, () => wave("random"));
</script>

<template>
  <div ref="box" class="dotgrid" :style="{ '--cols': cols }" aria-hidden="true">
    <i v-for="n in cols * rows" :key="n" @click="wave(n - 1)" ></i>
  </div>
</template>
