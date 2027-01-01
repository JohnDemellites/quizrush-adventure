<script setup>
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import GameButton from '../../components/ui/GameButton.vue'
import { api } from '../../lib/api.js'

const route = useRoute()
const router = useRouter()
const review = ref(null)
const error = ref('')

onMounted(async () => {
  try {
    const data = await api(`/api/student/history/${route.params.sessionId}`, { auth: 'student' })
    review.value = data.review
  } catch (err) {
    error.value = err.message
  }
})
</script>

<template>
  <div class="review">
    <GameButton variant="ghost" @click="router.push('/student/history')">Back to history</GameButton>
    <p v-if="error" class="error">{{ error }}</p>

    <template v-if="review">
      <header class="panel summary">
        <p class="eyebrow">Game review</p>
        <h1>{{ review.quizTitle }}</h1>
        <p>Final score: <strong>{{ review.score }}</strong></p>
        <p>{{ review.correctCount }} correct · {{ review.wrongCount }} incorrect</p>
      </header>

      <article
        v-for="question in review.questions"
        :key="question.id"
        class="panel question"
        :class="{ good: question.correct, bad: question.answered && !question.correct, skip: !question.answered }"
      >
        <p class="meta">Question {{ question.number }} · {{ question.topic || 'Quiz' }}</p>
        <img v-if="question.image" :src="question.image" alt="" />
        <h2>{{ question.prompt }}</h2>
        <p v-if="question.answered">
          Your answer:
          <strong>{{ question.selectedText }}</strong>
          · {{ question.correct ? 'Correct' : 'Incorrect' }}
        </p>
        <p v-else>You did not answer this question.</p>
        <p v-if="!question.correct" class="correct-answer">
          Correct answer: <strong>{{ question.correctText }}</strong>
        </p>
      </article>
    </template>
  </div>
</template>

<style scoped>
.review { display: flex; flex-direction: column; gap: 0.8rem; }
.summary, .question { padding: 1rem; }
.eyebrow {
  letter-spacing: 0.16em;
  text-transform: uppercase;
  font-size: 0.75rem;
  color: #ffe9a8;
}
.question img {
  max-width: 220px;
  border-radius: 10px;
  margin: 0.4rem 0;
}
.meta { font-size: 0.78rem; opacity: 0.75; }
.good { border-color: var(--leaf); }
.bad { border-color: var(--rose); }
.skip { border-color: rgba(255,255,255,0.2); }
.correct-answer { color: #ffe9a8; }
.error { color: #ffb3c1; }
</style>
