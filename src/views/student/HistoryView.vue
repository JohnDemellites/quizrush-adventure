<script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import GameButton from '../../components/ui/GameButton.vue'
import { api } from '../../lib/api.js'

const router = useRouter()
const games = ref([])
const error = ref('')

onMounted(async () => {
  try {
    const data = await api('/api/student/history', { auth: 'student' })
    games.value = data.games
  } catch (err) {
    error.value = err.message
  }
})

function formatDate(value) {
  return value ? new Date(value).toLocaleString() : 'In progress'
}
</script>

<template>
  <div class="history">
    <h1>Game history</h1>
    <p v-if="error" class="error">{{ error }}</p>
    <p v-else-if="!games.length">You have not joined any games yet.</p>

    <article v-for="game in games" :key="game.playerId" class="game panel">
      <div>
        <h2>{{ game.quizTitle }}</h2>
        <p>Code {{ game.code }} · {{ game.completed ? 'Completed' : 'In progress' }}</p>
        <p>Score {{ game.score }} · {{ game.correctCount }} correct · {{ game.wrongCount }} wrong</p>
        <p class="when">{{ formatDate(game.finishedAt || game.joinedAt) }}</p>
      </div>
      <GameButton
        v-if="game.completed"
        @click="router.push(`/student/history/${game.sessionId}`)"
      >
        Review answers
      </GameButton>
    </article>
  </div>
</template>

<style scoped>
.history { display: flex; flex-direction: column; gap: 0.8rem; }
.game {
  padding: 1rem;
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  align-items: center;
  flex-wrap: wrap;
}
.when { opacity: 0.7; font-size: 0.82rem; }
.error { color: #ffb3c1; }
</style>
