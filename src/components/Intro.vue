<script setup>
// Intro d'entrée en motion design 2D (anime.js) : un bloc orange balaie et révèle « MEHUB »,
// deux traits se tracent, puis trois bandes en biais traversent l'écran et découvrent le menu.
// Uniquement transform et opacity : animé par le compositeur du navigateur, donc fluide.
import { onMounted, onUnmounted, ref } from "vue";
import { createTimeline, splitText, stagger } from "animejs";

const emit = defineEmits(["covered", "done"]);
const root = ref(null);
const title = ref(null);
const block = ref(null);
const lines = ref([]);
const sub = ref(null);
const bands = ref([]);
let intro = null;
let leaving = false;

// Sortie : les bandes couvrent l'écran, le site se monte dessous, puis elles repartent.
function leave() {
  if (leaving) return;
  leaving = true;
  intro?.pause();
  createTimeline({ defaults: { duration: 520, ease: "inOutQuart" } })
    .add(bands.value, { x: ["-130%", "0%"], delay: stagger(70) })
    .call(() => {
      root.value.style.visibility = "hidden";
      emit("covered");
    })
    .add(bands.value, { x: ["0%", "130%"], delay: stagger(70) }, "+=60")
    .call(() => emit("done"));
}
const onKey = (e) => ["Escape", "Enter", " "].includes(e.key) && leave();

onMounted(() => {
  window.addEventListener("keydown", onKey);
  const { chars } = splitText(title.value, { chars: { wrap: "clip" } });
  intro = createTimeline({ defaults: { ease: "inOutQuart" } })
    // le bloc entre par la gauche et couvre le titre…
    .add(block.value, { x: ["-101%", "0%"], duration: 380 })
    .set(title.value, { opacity: 1 })
    // …puis sort par la droite en laissant les lettres, qui finissent de monter
    .add(block.value, { x: ["0%", "101%"], duration: 380 })
    .add(chars, { y: ["60%", "0%"], duration: 620, delay: stagger(30), ease: "outExpo" }, "<<")
    .add(lines.value, { scaleX: [0, 1], duration: 600, ease: "outExpo" }, "-=450")
    .add(sub.value, { y: ["100%", "0%"], opacity: [0, 1], duration: 500, ease: "outExpo" }, "<<+=80")
    .call(leave, "+=420");
});

onUnmounted(() => {
  window.removeEventListener("keydown", onKey);
  intro?.pause();
});
</script>

<template>
  <div>
    <div ref="root" class="intro" role="dialog" aria-label="Intro de Mehub" @click="leave">
      <div class="intro-stage">
        <i :ref="(el) => (lines[0] = el)" class="intro-line"></i>
        <div class="intro-mask">
          <h1 ref="title" class="intro-title">Mehub</h1>
          <i ref="block" class="intro-block" aria-hidden="true"></i>
        </div>
        <i :ref="(el) => (lines[1] = el)" class="intro-line"></i>
        <div class="intro-submask"><p ref="sub" class="intro-sub">Révisions · Projets · Jeux du jour</p></div>
      </div>
      <button class="intro-skip" type="button" @click.stop="leave">Passer <kbd>↵</kbd></button>
    </div>
    <div class="intro-bands" aria-hidden="true">
      <i v-for="n in 3" :key="n" :ref="(el) => (bands[n - 1] = el)" :class="'b' + n"></i>
    </div>
  </div>
</template>
