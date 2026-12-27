<script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import GameButton from '../../components/ui/GameButton.vue'
import CreatureArt from '../../components/art/CreatureArt.vue'
import { getCreature } from '../../data/creatures.js'
import { api } from '../../lib/api.js'

const router = useRouter()
const quizzes = ref([])
const sessions = ref([])
const error = ref('')

async function load() {
  error.value = ''
  try {
    const [quizData, sessionData] = await Promise.all([api('/api/quizzes'), api('/api/sessions')])
    quizzes.value = quizData.quizzes
    sessions.value = sessionData.sessions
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
      <GameButton @click="createQuiz">+ New quiz</GameButton>
    </div>

    <p v-if="error" class="error">{{ error }}</p>

    <div v-if="!quizzes.length" class="empty panel">No quizzes yet. Create one to get started.</div>

    <article v-for="quiz in quizzes" :key="quiz.id" class="quiz panel">
      <div>
        <h2>{{ quiz.title }}</h2>
        <p>{{ quiz.questionCount }} questions · {{ quiz.status }} · {{ formatDate(quiz.createdAt) }}</p>
        <div class="monsters">
          <span v-for="id in quiz.monsters" :key="id" class="monster">
            <CreatureArt :art="getCreature(id)?.art || id" />
            {{ getCreature(id)?.name || id }}
          </span>
        </div>
      </div>
      <div class="actions">
        <GameButton variant="ghost" @click="router.push(`/teacher/quizzes/${quiz.id}`)">Edit</GameButton>
        <GameButton variant="ghost" @click="duplicate(quiz.id)">Duplicate</GameButton>
        <GameButton variant="soft" :disabled="quiz.status !== 'ready'" @click="launch(quiz.id)">Launch</GameButton>
        <GameButton variant="ghost" @click="remove(quiz.id)">Delete</GameButton>
      </div>
    </article>

    <section v-if="sessions.length" class="recent">
      <h2>Recent games</h2>
      <button
        v-for="session in sessions"
        :key="session.id"
        type="button"
        class="session panel"
        @click="router.push(session.status === 'finished' ? `/teacher/sessions/${session.id}/results` : `/teacher/sessions/${session.id}`)"
      >
        <strong>{{ session.quizTitle }}</strong>
        <span>{{ session.code }} · {{ session.status }} · {{ session.players.length }} students</span>
      </button>
    </section>
  </div>
</template>

<style scoped>
.dash { display: flex; flex-direction: column; gap: 0.9rem; }
.head { display: flex; justify-content: space-between; gap: 1rem; align-items: end; flex-wrap: wrap; }
.quiz, .session, .empty { padding: 1rem; }
.quiz { display: flex; justify-content: space-between; gap: 1rem; flex-wrap: wrap; }
.monsters { display: flex; flex-wrap: wrap; gap: 0.4rem; margin-top: 0.5rem; }
.monster {
  display: flex; align-items: center; gap: 0.3rem;
  padding: 0.15rem 0.5rem 0.15rem 0.15rem;
  border-radius: 999px; background: rgba(0,0,0,0.28); font-size: 0.78rem;
}
.monster :deep(svg) { width: 28px; height: 28px; }
.actions { display: flex; flex-wrap: wrap; gap: 0.4rem; align-items: start; }
.recent { display: flex; flex-direction: column; gap: 0.5rem; }
.session { text-align: left; display: flex; flex-direction: column; }
.error { color: #ffb3c1; }
</style>
