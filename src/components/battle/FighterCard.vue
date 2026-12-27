<script setup>
import HealthBar from './HealthBar.vue'
import PlayerArt from '../art/PlayerArt.vue'
import CreatureArt from '../art/CreatureArt.vue'

const props = defineProps({
  name: { type: String, required: true },
  title: { type: String, default: '' },
  hp: { type: Number, required: true },
  maxHp: { type: Number, required: true },
  art: { type: String, required: true },
  side: { type: String, default: 'hero' }, // hero | enemy
  shields: { type: Number, default: 0 },
  accent: { type: String, default: '#4ad07c' },
  hurt: { type: Boolean, default: false },
})
</script>

<template>
  <div class="fighter" :class="[`side-${props.side}`, { hurt: props.hurt }]">
    <div class="portrait" :style="{ '--accent': props.accent }">
      <PlayerArt v-if="props.side === 'hero'" :art="props.art" />
      <CreatureArt v-else :art="props.art" />
    </div>

    <div class="info">
      <div class="name-row">
        <h3>{{ props.name }}</h3>
        <span v-if="props.title" class="title">{{ props.title }}</span>
      </div>
      <HealthBar :value="props.hp" :max="props.maxHp" :color="props.accent" :flip="props.side === 'enemy'" />
      <div v-if="props.side === 'hero'" class="shields" :aria-label="`${props.shields} shields`">
        <span v-for="i in 2" :key="i" class="shield" :class="{ on: i <= props.shields }">🛡</span>
        <span class="shield-label">Agimat Shield</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.fighter {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.6rem 0.9rem;
  border-radius: var(--radius-md);
  background: rgba(16, 8, 34, 0.6);
  border: 2px solid rgba(255, 255, 255, 0.16);
  box-shadow: 0 8px 18px rgba(0, 0, 0, 0.3);
  min-width: 0;
}

.side-enemy {
  flex-direction: row-reverse;
}

.fighter.hurt {
  animation: shake 0.45s ease;
  border-color: var(--rose);
}

.portrait {
  position: relative;
  flex: 0 0 auto;
  width: 66px;
  height: 66px;
  border-radius: 50%;
  overflow: hidden;
  background: radial-gradient(circle at 50% 30%, rgba(255, 255, 255, 0.22), rgba(0, 0, 0, 0.45));
  border: 3px solid var(--accent);
  box-shadow: inset 0 0 14px rgba(0, 0, 0, 0.5);
}

.portrait :deep(svg) {
  transform: scale(1.65) translateY(23%);
  transform-origin: center;
}

.info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
}

.name-row {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
  min-width: 0;
}

.side-enemy .name-row {
  flex-direction: row-reverse;
}

h3 {
  font-size: 1.1rem;
  font-weight: 800;
  white-space: nowrap;
}

.title {
  font-size: 0.72rem;
  opacity: 0.65;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.shields {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.72rem;
}

.shield {
  filter: grayscale(1);
  opacity: 0.3;
  transition: all 0.25s ease;
}

.shield.on {
  filter: none;
  opacity: 1;
  text-shadow: 0 0 10px var(--sky);
  transform: scale(1.15);
}

.shield-label {
  opacity: 0.55;
  margin-left: 0.15rem;
}

@media (max-width: 720px) {
  .portrait {
    width: 52px;
    height: 52px;
  }
  h3 {
    font-size: 0.95rem;
  }
  .title {
    display: none;
  }
}
</style>
