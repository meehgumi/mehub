<script setup>
import { PROJETS } from "../data.js";
import { section } from "../sections.js";
import SecHead from "../components/SecHead.vue";
const s = section("projets");
</script>

<template>
  <section>
    <SecHead :num="s.num" :kicker="s.sub" title="Projets" />
    <div v-stagger.grid class="grid">
      <article v-for="(p, i) in PROJETS" :style="{ '--i': i }" :key="p.id" class="card" :class="p.theme">
        <div class="deco" style="right:-40px;bottom:-60px;width:180px;height:180px;background:var(--acc)"></div>
        <span class="tag">{{ p.tag }}</span>
        <h3 class="serif" style="font-size:44px;line-height:1;margin:0">{{ p.titre }}</h3>
        <div class="meta" style="flex-wrap:wrap;justify-content:start">
          <a v-for="l in p.liens" :key="l.url" class="pill" :href="l.url" target="_blank" rel="noopener">{{ l.label }} <span class="arr ne">↗</span></a>
        </div>
      </article>
      <div class="card empty" :style="{ '--i': PROJETS.length }"><div><b>+</b>Nouveau projet<p class="hint" style="font-weight:400;margin:6px 0 0">Dis à Claude son nom et ses liens.</p></div></div>
    </div>
  </section>
</template>
