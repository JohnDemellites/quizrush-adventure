<script setup>
import AnswerButton from './AnswerButton.vue'
import TimerBar from './TimerBar.vue'

const props = defineProps({
  question: { type: Object, required: true },
  questionNumber: { type: Number, required: true },
  totalQuestions: { type: Number, required: true },
  selectedChoice: { type: Number, default: null },
  revealed: { type: Boolean, default: false },
  answerable: { type: Boolean, default: true },
  seconds: { type: Number, required: true },
  timeRatio: { type: Number, required: true },
})

const emit = defineEmits(['answer'])

function stateFor(index) {
  if (!props.revealed) return 'idle'
  if (index === props.question.answer) return 'correct'
  if (index === props.selectedChoice) return 'wrong'
  return 'dimmed'
}
</script>

<template>
  <section class="question-panel panel">
    <header>
      <span class="counter">Question {{ props.questionNumber }} of {{ props.totalQuestions }}</span>
      <span class="topic">{{ props.question.topic }}</span>
    </header>

    <TimerBar :seconds="props.seconds" :ratio="props.timeRatio" :running="props.answerable" />

    <img
      v-if="props.question.image"
      class="question-image"
      :src="props.question.image"
      alt="Question illustration"
    />

    <h2 class="prompt">{{ props.question.prompt }}</h2>

    <div class="answers">
      <AnswerButton
        v-for="(choice, index) in props.question.choices"
        :key="`${props.question.id}-${index}`"
        :label="choice"
        :index="index"
        :state="stateFor(index)"
        :disabled="!props.answerable"
        @choose="emit('answer', $event)"
      />
    </div>
  </section>
</template>

<style scoped>
.question-panel {
  padding: 0.9rem 1rem 1.1rem;
  display: flex;
  flex-direction: column;
  gap: 0.7rem;
  animation: slide-up 0.35s ease both;
}

header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  font-size: 0.82rem;
}

.counter {
  font-family: var(--font-display);
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  opacity: 0.85;
}

.topic {
  padding: 0.2rem 0.65rem;
  border-radius: 999px;
  background: rgba(255, 201, 77, 0.18);
  border: 1px solid rgba(255, 201, 77, 0.5);
  color: #ffe9a8;
  font-size: 0.74rem;
  white-space: nowrap;
}

.question-image {
  display: block;
  max-width: min(280px, 100%);
  max-height: 140px;
  margin: 0 auto;
  border-radius: var(--radius-sm);
  object-fit: contain;
  background: rgba(0, 0, 0, 0.25);
}

.prompt {
  font-size: clamp(1.15rem, 2.4vw, 1.6rem);
  line-height: 1.25;
  text-align: center;
  text-shadow: 0 3px 0 rgba(0, 0, 0, 0.35);
  margin: 0.1rem 0 0.2rem;
}

.answers {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.6rem;
}

@media (max-width: 560px) {
  .question-panel {
    padding: 0.6rem 0.7rem 0.75rem;
    gap: 0.45rem;
  }
  .answers {
    grid-template-columns: 1fr;
    gap: 0.45rem;
  }
}
</style>
