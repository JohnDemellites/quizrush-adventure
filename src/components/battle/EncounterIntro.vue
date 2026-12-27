<script setup>
import CreatureArt from '../art/CreatureArt.vue'
import GameButton from '../ui/GameButton.vue'

const props = defineProps({
  creature: { type: Object, required: true },
  encounterNumber: { type: Number, required: true },
  encounterTotal: { type: Number, required: true },
  questionCount: { type: Number, required: true },
})

const emit = defineEmits(['begin'])
</script>

<template>
  <div class="intro-overlay">
    <div class="card panel" :style="{ '--accent': props.creature.palette.primary }">
      <span class="chip">Encounter {{ props.encounterNumber }} of {{ props.encounterTotal }}</span>

      <div class="portrait">
        <CreatureArt :art="props.creature.art" />
      </div>

      <h2>{{ props.creature.name }}</h2>
      <p class="title">{{ props.creature.title }}</p>
      <p class="lore">{{ props.creature.lore }}</p>
      <p class="taunt">“{{ props.creature.taunt }}”</p>

      <ul class="stats">
        <li><span>❤️</span> {{ props.creature.maxHp }} HP</li>
        <li><span>⚡</span> {{ props.creature.attack }} attack</li>
        <li><span>❓</span> {{ props.questionCount }} questions</li>
      </ul>

      <GameButton size="lg" @click="emit('begin')">Laban! Let's Battle</GameButton>
    </div>
  </div>
</template>

<style scoped>
.intro-overlay {
  position: fixed;
  inset: 0;
  z-index: 30;
  display: grid;
  place-items: center;
  padding: 1rem;
  background: rgba(8, 4, 20, 0.72);
  backdrop-filter: blur(6px);
  animation: fade-in 0.3s ease both;
}

.card {
  width: min(460px, 100%);
  max-height: 100%;
  overflow-y: auto;
  padding: 1.2rem 1.4rem 1.5rem;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.45rem;
  border-color: var(--accent);
  box-shadow: 0 0 40px -8px var(--accent), var(--shadow-pop);
  animation: pop-in 0.45s cubic-bezier(0.22, 1.4, 0.4, 1) both;
}

.chip {
  padding: 0.22rem 0.8rem;
  border-radius: 999px;
  font-size: 0.74rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  font-family: var(--font-display);
  background: rgba(255, 255, 255, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.28);
}

.portrait {
  width: 150px;
  height: 165px;
  animation: float-soft 3.6s ease-in-out infinite;
  filter: drop-shadow(0 10px 18px rgba(0, 0, 0, 0.5));
}

h2 {
  font-size: 2rem;
  line-height: 1;
  color: var(--accent);
  text-shadow: 0 3px 0 rgba(0, 0, 0, 0.45);
}

.title {
  font-size: 0.9rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  opacity: 0.75;
}

.lore {
  font-size: 0.9rem;
  line-height: 1.45;
  opacity: 0.9;
}

.taunt {
  font-size: 0.95rem;
  font-style: italic;
  color: #ffe9a8;
}

.stats {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.4rem;
  margin: 0.3rem 0 0.5rem;
}

.stats li {
  display: flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.25rem 0.7rem;
  border-radius: 999px;
  font-size: 0.8rem;
  font-family: var(--font-display);
  font-weight: 700;
  background: rgba(0, 0, 0, 0.35);
  border: 1px solid rgba(255, 255, 255, 0.18);
}

@keyframes fade-in {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@media (max-width: 560px) {
  .portrait {
    width: 118px;
    height: 130px;
  }
  h2 {
    font-size: 1.6rem;
  }
  .lore {
    font-size: 0.84rem;
  }
}
</style>
