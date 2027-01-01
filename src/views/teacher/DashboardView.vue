<script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import GameButton from '../../components/ui/GameButton.vue'
import { api } from '../../lib/api.js'

const router = useRouter()
const quizzes = ref([])
const error = ref('')

async function load() {
  error.value = ''
  try {
    const quizData = await api('/api/quizzes')
    quizzes.value = quizData.quizzes
  } catch (err) {
    error.value = err.message
  }
}

async function createQuiz() {
  const { quiz } = await api('/api/quizzes', { method: 'POST', body: { title: 'New Adventure Quiz' } })
  router.push(`/teacher/quizzes/${quiz.id}`)
}

async function duplicate(id) {
  const { quiz } = await api(`/api/quizzes/${id}/duplicate`, { method: 'POST' })
  router.push(`/teacher/quizzes/${quiz.id}`)
}

async function remove(id) {
  if (!confirm('Delete this quiz?')) return
  await api(`/api/quizzes/${id}`, { method: 'DELETE' })
  await load()
}

async function launch(id) {
  try {
    const { session } = await api(`/api/quizzes/${id}/launch`, { method: 'POST' })
    router.push(`/teacher/sessions/${session.id}`)
  } catch (err) {
    error.value = err.message
  }
}

function formatDate(value) {
  return new Date(value).toLocaleString()
}

onMounted(load)
</script>

<template>
  <div class="dash">
    <div class="head">
      <div>
        <h1>Your quizzes</h1>
        <p>Create adventures, assign monsters, and host a live game.</p>
      </div>
      <div class="head-actions">
        <GameButton variant="soft" @click="router.push('/teacher/games')">Recent games</GameButton>
        <GameButton variant="soft" @click="router.push('/teacher/question-bank')">Question Database</GameButton>
        <GameButton @click="createQuiz">+ New quiz</GameButton>
      </div>
    </div>

    <p v-if="error" class="error">{{ error }}</p>

    <div v-if="!quizzes.length" class="empty panel">No quizzes yet. Create one to get started.</div>

    <article v-for="quiz in quizzes" :key="quiz.id" class="quiz panel">
      <div>
        <h2>{{ quiz.title }}</h2>
        <p>{{ quiz.questionCount }} questions · {{ quiz.status }} · {{ formatDate(quiz.createdAt) }}</p>
      </div>
      <div class="actions">
        <GameButton variant="ghost" @click="router.push(`/teacher/quizzes/${quiz.id}`)">Edit</GameButton>
        <GameButton variant="ghost" @click="duplicate(quiz.id)">Duplicate</GameButton>
        <GameButton variant="soft" :disabled="quiz.status !== 'ready'" @click="launch(quiz.id)">Launch</GameButton>
        <GameButton variant="ghost" @click="remove(quiz.id)">Delete</GameButton>
      </div>
    </article>
  </div>
</template>

<style scoped>
.dash { display: flex; flex-direction: column; gap: 0.9rem; }
.head { display: flex; justify-content: space-between; gap: 1rem; align-items: end; flex-wrap: wrap; }
.head-actions { display: flex; flex-wrap: wrap; gap: 0.4rem; }
.quiz, .empty { padding: 1rem; }
.quiz { display: flex; justify-content: space-between; gap: 1rem; flex-wrap: wrap; }
.actions { display: flex; flex-wrap: wrap; gap: 0.4rem; align-items: start; }
.error { color: #ffb3c1; }
</style>
