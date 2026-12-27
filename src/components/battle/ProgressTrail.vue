<script setup>
const props = defineProps({
  encounters: { type: Array, required: true },
  currentIndex: { type: Number, required: true },
  defeated: { type: Array, default: () => [] },
})

function stateFor(encounter, index) {
  if (props.defeated.includes(encounter.creature.id)) return 'won'
  if (index === props.currentIndex) return 'current'
  if (index < props.currentIndex) return 'passed'
  return 'locked'
}
</script>

<template>
  <ol class="trail" aria-label="Adventure progress">
    <li
      v-for="(encounter, index) in props.encounters"
      :key="encounter.creature.id"
      :class="stateFor(encounter, index)"
    >
      <span class="dot" />
      <span class="label">{{ encounter.creature.name }}</span>
    </li>
  </ol>
</template>

<style scoped>
.trail {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.15rem;
  flex-wrap: wrap;
}

li {
  display: flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.2rem 0.5rem;
  border-radius: 999px;
  font-size: 0.72rem;
  font-family: var(--font-display);
  font-weight: 700;
  opacity: 0.45;
  transition: all 0.3s ease;
}

.dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.55);
}

li.current {
  opacity: 1;
  background: rgba(255, 201, 77, 0.18);
  border: 1px solid rgba(255, 201, 77, 0.55);
}

li.current .dot {
  background: var(--gold);
  box-shadow: 0 0 10px var(--gold);
  animation: twinkle 1.6s ease-in-out infinite;
}

li.won {
  opacity: 0.95;
}

li.won .dot {
  background: var(--leaf);
  box-shadow: 0 0 8px var(--leaf);
}

li.passed .dot {
  background: var(--rose);
}

@media (max-width: 720px) {
  .label {
    display: none;
  }
  li {
    padding: 0.2rem;
  }
}
</style>
