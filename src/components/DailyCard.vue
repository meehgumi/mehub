<script setup>
defineProps({ task: Object, done: Boolean, asking: Boolean, editing: Boolean, locked: Boolean });
const emit = defineEmits(["toggle", "play", "dismiss", "remove"]);
</script>

<template>
  <article class="task" :class="{ done }">
    <div style="display:flex;justify-content:space-between;gap:12px;align-items:start">
      <h3>{{ task.label }}</h3>
      <button v-pop class="check" type="button" :disabled="locked" :aria-pressed="done" :aria-label="(done ? 'Marquer non fait : ' : 'Marquer fait : ') + task.label" @click="emit('toggle')">
        {{ done ? "✓" : "" }}
      </button>
    </div>
    <p v-if="done" class="hint" style="margin:0">Fait aujourd'hui.</p>
    <div v-else-if="asking" class="ask">
      Fait ?
      <button class="pill" type="button" :disabled="locked" @click="emit('toggle')">Oui</button>
      <button class="pill ghost" type="button" @click="emit('dismiss')">Pas encore</button>
    </div>
    <div class="acts">
      <a class="pill" :class="{ dark: !done }" :href="task.url" target="_blank" rel="noopener" @click="emit('play')">{{ done ? "Rouvrir" : "Jouer" }} <span class="arr ne">↗</span></a>
      <button v-if="editing" class="rm" type="button" :disabled="locked" @click="emit('remove')">Retirer</button>
    </div>
  </article>
</template>
