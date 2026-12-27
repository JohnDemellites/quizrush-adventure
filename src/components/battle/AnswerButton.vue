<script setup>
import { computed } from 'vue'

const props = defineProps({
  label: { type: String, required: true },
  index: { type: Number, required: true },
  state: { type: String, default: 'idle' }, // idle | correct | wrong | dimmed
  disabled: { type: Boolean, default: false },
})

const emit = defineEmits(['choose'])

const SHAPES = ['triangle', 'diamond', 'circle', 'square']
const LETTERS = ['A', 'B', 'C', 'D']

const shape = computed(() => SHAPES[props.index % 4])
const letter = computed(() => LETTERS[props.index % 4])
</script>

<template>
  <button
    class="answer"
    :class="[`c${props.index % 4}`, `state-${props.state}`]"
    :disabled="props.disabled"
    type="button"
    @click="emit('choose', props.index)"
  >
    <span class="badge" :class="shape"><i>{{ letter }}</i></span>
    <span class="text">{{ props.label }}</span>
    <span v-if="props.state === 'correct'" class="mark">✔</span>
    <span v-else-if="props.state === 'wrong'" class="mark">✘</span>
  </button>
</template>

<style scoped>
.answer {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
  min-height: 64px;
  padding: 0.7rem 1rem;
  text-align: left;
  border-radius: var(--radius-md);
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 1.02rem;
  color: #fff;
  text-shadow: 0 2px 2px rgba(0, 0, 0, 0.3);
  border: 2px solid rgba(255, 255, 255, 0.3);
  transition: transform 0.12s ease, box-shadow 0.12s ease, filter 0.2s ease, opacity 0.2s ease;
}

.c0 {
  background: linear-gradient(180deg, #ff7f8a, #e03651);
  box-shadow: 0 6px 0 #a7152c, 0 12px 20px rgba(0, 0, 0, 0.3);
}
.c1 {
  background: linear-gradient(180deg, #6fc0ff, #2a7fd4);
  box-shadow: 0 6px 0 #17539a, 0 12px 20px rgba(0, 0, 0, 0.3);
}
.c2 {
  background: linear-gradient(180deg, #ffd166, #e0a01b);
  color: #3a2208;
  text-shadow: 0 2px 1px rgba(255, 255, 255, 0.3);
  box-shadow: 0 6px 0 #a06f0c, 0 12px 20px rgba(0, 0, 0, 0.3);
}
.c3 {
  background: linear-gradient(180deg, #7ce39a, #26a35d);
  box-shadow: 0 6px 0 #14703c, 0 12px 20px rgba(0, 0, 0, 0.3);
}

.answer:hover:not(:disabled) {
  transform: translateY(-3px);
  filter: brightness(1.07);
}

.answer:active:not(:disabled) {
  transform: translateY(3px);
  box-shadow: 0 2px 0 rgba(0, 0, 0, 0.45);
}

.answer:focus-visible {
  outline: 3px solid #fff;
  outline-offset: 3px;
}

.state-dimmed {
  opacity: 0.4;
  filter: grayscale(0.6);
}

.state-correct {
  animation: pop-in 0.45s ease;
  border-color: #fff;
  box-shadow: 0 0 0 4px rgba(255, 255, 255, 0.55), 0 0 30px 6px rgba(124, 227, 154, 0.7);
}

.state-wrong {
  animation: shake 0.45s ease;
  border-color: rgba(255, 255, 255, 0.8);
  filter: saturate(0.6);
}

.badge {
  flex: 0 0 auto;
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  background: rgba(255, 255, 255, 0.92);
  color: #241240;
  text-shadow: none;
  font-size: 0.9rem;
}

.badge i {
  font-style: normal;
}

.badge.triangle {
  clip-path: polygon(50% 4%, 96% 96%, 4% 96%);
  padding-top: 8px;
  border-radius: 4px;
}
.badge.diamond {
  clip-path: polygon(50% 0, 100% 50%, 50% 100%, 0 50%);
}
.badge.circle {
  border-radius: 50%;
}
.badge.square {
  border-radius: 7px;
}

.text {
  flex: 1;
  line-height: 1.2;
}

.mark {
  font-size: 1.4rem;
}

@media (max-width: 720px) {
  .answer {
    min-height: 56px;
    font-size: 0.95rem;
    padding: 0.55rem 0.75rem;
  }
  .badge {
    width: 28px;
    height: 28px;
    font-size: 0.8rem;
  }
}

@media (max-width: 560px) {
  .answer {
    min-height: 50px;
  }
}
</style>
