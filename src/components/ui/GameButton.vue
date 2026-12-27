<script setup>
import { sfx } from '../../game/audio.js'

const props = defineProps({
  variant: { type: String, default: 'primary' }, // primary | ghost | soft
  size: { type: String, default: 'md' }, // md | lg
  disabled: { type: Boolean, default: false },
})

const emit = defineEmits(['click'])

function onClick(event) {
  if (props.disabled) return
  sfx.play('tap')
  emit('click', event)
}
</script>

<template>
  <button
    class="game-button"
    :class="[`is-${props.variant}`, `size-${props.size}`]"
    :disabled="props.disabled"
    type="button"
    @click="onClick"
  >
    <span class="label"><slot /></span>
  </button>
</template>

<style scoped>
.game-button {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  font-family: var(--font-display);
  font-weight: 800;
  letter-spacing: 0.02em;
  border-radius: 999px;
  padding: 0.8rem 1.7rem;
  font-size: 1.05rem;
  color: #3a2208;
  background: linear-gradient(180deg, #ffd978, var(--gold-deep));
  box-shadow: 0 6px 0 #a96a07, 0 12px 22px rgba(0, 0, 0, 0.35);
  transition: transform 0.12s ease, box-shadow 0.12s ease, filter 0.12s ease;
}

.size-lg {
  padding: 1.05rem 2.6rem;
  font-size: 1.35rem;
}

.game-button:hover:not(:disabled) {
  filter: brightness(1.06);
  transform: translateY(-2px);
}

.game-button:active:not(:disabled) {
  transform: translateY(4px);
  box-shadow: 0 2px 0 #a96a07, 0 6px 12px rgba(0, 0, 0, 0.3);
}

.game-button:focus-visible {
  outline: 3px solid #fff;
  outline-offset: 3px;
}

.is-ghost {
  color: var(--parchment);
  background: rgba(255, 255, 255, 0.08);
  border: 2px solid rgba(255, 255, 255, 0.28);
  box-shadow: 0 5px 0 rgba(0, 0, 0, 0.3);
}

.is-soft {
  color: #0d2e1c;
  background: linear-gradient(180deg, #8bf0ad, var(--leaf-deep));
  box-shadow: 0 6px 0 #167a41, 0 12px 22px rgba(0, 0, 0, 0.3);
}

.game-button:disabled {
  opacity: 0.55;
  box-shadow: 0 3px 0 rgba(0, 0, 0, 0.3);
}
</style>
