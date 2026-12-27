<script setup>
import { computed } from 'vue'

const props = defineProps({
  seconds: { type: Number, required: true },
  ratio: { type: Number, required: true },
  running: { type: Boolean, default: true },
})

const display = computed(() => Math.ceil(props.seconds))
const urgent = computed(() => props.running && props.seconds <= 5)
</script>

<template>
  <div class="timer" :class="{ urgent }">
    <div class="clock">
      <span class="glyph">⏱</span>
      <span class="value">{{ display }}</span>
    </div>
    <div class="track">
      <div class="fill" :style="{ width: Math.max(0, props.ratio * 100) + '%' }" />
    </div>
  </div>
</template>

<style scoped>
.timer {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  width: 100%;
}

.clock {
  display: flex;
  align-items: center;
  gap: 0.3rem;
  font-family: var(--font-display);
  font-weight: 800;
  font-size: 1.1rem;
  min-width: 56px;
}

.glyph {
  font-size: 1rem;
  opacity: 0.8;
}

.track {
  flex: 1;
  height: 12px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.45);
  border: 2px solid rgba(255, 255, 255, 0.22);
  overflow: hidden;
}

.fill {
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, var(--leaf), var(--gold));
  transition: width 0.12s linear;
}

.urgent .fill {
  background: linear-gradient(90deg, var(--gold), var(--rose-deep));
}

.urgent .value {
  color: #ff9aa8;
  animation: pulse 0.7s ease-in-out infinite;
  display: inline-block;
}

@keyframes pulse {
  0%,
  100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.25);
  }
}
</style>
