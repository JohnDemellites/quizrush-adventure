<script setup>
const props = defineProps({
  feedback: { type: Object, default: null }, // { tone, title, message }
})

const ICONS = {
  good: '⚔️',
  bad: '💫',
  blocked: '🛡',
}
</script>

<template>
  <Transition name="banner">
    <div v-if="props.feedback" class="feedback" :class="`tone-${props.feedback.tone}`">
      <span class="icon">{{ ICONS[props.feedback.tone] ?? '✨' }}</span>
      <div class="copy">
        <strong>{{ props.feedback.title }}</strong>
        <p>{{ props.feedback.message }}</p>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.feedback {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  padding: 0.6rem 0.9rem;
  border-radius: var(--radius-md);
  border: 2px solid rgba(255, 255, 255, 0.3);
  background: rgba(16, 8, 34, 0.82);
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.35);
}

.tone-good {
  border-color: var(--leaf);
  background: linear-gradient(180deg, rgba(74, 208, 124, 0.3), rgba(16, 8, 34, 0.86));
}

.tone-bad {
  border-color: var(--rose);
  background: linear-gradient(180deg, rgba(255, 107, 139, 0.28), rgba(16, 8, 34, 0.86));
}

.tone-blocked {
  border-color: var(--sky);
  background: linear-gradient(180deg, rgba(94, 200, 255, 0.28), rgba(16, 8, 34, 0.86));
}

.icon {
  font-size: 1.6rem;
  flex: 0 0 auto;
}

.copy {
  min-width: 0;
}

strong {
  display: block;
  font-family: var(--font-display);
  font-size: 1.1rem;
  line-height: 1.1;
}

p {
  font-size: 0.85rem;
  opacity: 0.88;
  line-height: 1.3;
}

.banner-enter-active {
  animation: pop-in 0.35s ease both;
}

.banner-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.banner-leave-to {
  opacity: 0;
  transform: translateY(8px);
}
</style>
