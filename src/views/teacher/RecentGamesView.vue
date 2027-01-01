<script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { api } from '../../lib/api.js'

const router = useRouter()
const sessions = ref([])
const error = ref('')

async function load() {
  error.value = ''
  try {
    const data = await api('/api/sessions')
    sessions.value = data.sessions
  } catch (err) {
    error.value = err.message
  }
}

function openSession(session) {
  router.push(session.status === 'finished' ? `/teacher/sessions/${session.id}/results` : `/teacher/sessions/${session.id}`)
}

onMounted(load)
</script>

<template>
  <div class="games">
    <div class="head">
      <div>
        <h1>Recent games</h1>
        <p>Open a live lobby or review a finished game.</p>
      </div>
    </div>

    <p v-if="error" class="error">{{ error }}</p>
    <div v-else-if="!sessions.length" class="empty panel">No games yet. Launch a quiz to host one.</div>

    <button
      v-for="session in sessions"
      :key="session.id"
      type="button"
      class="session panel"
      @click="openSession(session)"
    >
      <strong>{{ session.quizTitle }}</strong>
      <span>{{ session.code }} · {{ session.status }} · {{ session.players.length }} students</span>
    </button>
  </div>
</template>

<style scoped>
.games { display: flex; flex-direction: column; gap: 0.7rem; }
.head { margin-bottom: 0.3rem; }
.session, .empty { padding: 1rem; }
.session { text-align: left; display: flex; flex-direction: column; }
.error { color: #ffb3c1; }
</style>
