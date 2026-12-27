<script setup>
import { computed } from 'vue'

const props = defineProps({
  value: { type: Number, required: true },
  max: { type: Number, required: true },
  color: { type: String, default: '#4ad07c' },
  flip: { type: Boolean, default: false },
})

const percent = computed(() => Math.max(0, Math.min(100, (props.value / props.max) * 100)))
const tone = computed(() => {
  if (percent.value > 55) return props.color
  if (percent.value > 25) return '#ffc94d'
  return '#ff6b6b'
})
</script>

<template>
  <div class="hp" :class="{ flip: props.flip }">
    <div class="track">
      <div class="fill" :style="{ width: percent + '%', background: tone }">
        <span class="shine" />
      </div>
      <div class="ticks" />
    </div>
    <span class="numbers">{{ Math.max(0, props.value) }}<i>/{{ props.max }}</i></span>
  </div>
</template>

<style scoped>
.hp {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  width: 100%;
}

.flip {
  flex-direction: row-reverse;
}

.track {
  position: relative;
  flex: 1;
  height: 18px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.45);
  border: 2px solid rgba(255, 255, 255, 0.25);
  overflow: hidden;
}

.flip .track {
  transform: scaleX(-1);
}

.fill {
  position: absolute;
  inset: 0 auto 0 0;
  border-radius: 999px;
  transition: width 0.55s cubic-bezier(0.22, 1, 0.36, 1), background 0.4s ease;
}

.shine {
  position: absolute;
  inset: 2px 6px auto 6px;
  height: 4px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.45);
}

.ticks {
  position: absolute;
  inset: 0;
  background-image: repeating-linear-gradient(
    90deg,
    rgba(0, 0, 0, 0.18) 0 1px,
    transparent 1px 25%
  );
  pointer-events: none;
}

.numbers {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 0.85rem;
  min-width: 62px;
  text-align: right;
  text-shadow: 0 2px 0 rgba(0, 0, 0, 0.4);
}

.flip .numbers {
  text-align: left;
}

.numbers i {
  font-style: normal;
  opacity: 0.6;
  font-size: 0.75rem;
}
</style>
