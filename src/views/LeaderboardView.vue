<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import GameButton from '../components/ui/GameButton.vue'
import LeaderboardPanel from '../components/game/LeaderboardPanel.vue'
import { api, getStudentToken } from '../lib/api.js'
import { getSocket } from '../lib/socket.js'
import { clearPlayerSession, loadPlayerSession } from '../lib/playerSession.js'

const route = useRoute()
const router = useRouter()
const session = ref(null)
const players = ref([])
const me = loadPlayerSession()

function leave() {
  clearPlayerSession()
  router.push('/student/history')
}

onMounted(async () => {
  try {
    const { session: info } = await api(`/api/sessions/code/${route.params.code}`)
    session.value = info
    players.value = [...info.players]
      .sort((a, b) => b.score - a.score || (a.completionMs ?? 9e15) - (b.completionMs ?? 9e15))
      .map((player, index) => ({ ...player, rank: index + 1 }))
  } catch {
    // Socket updates can still fill this in.
  }

  getSocket().emit('student:join', {
    reconnectToken: me?.reconnectToken,
    studentToken: getStudentToken(),
  }, () => {})
  getSocket().on('game:finished', ({ leaderboard }) => {
    players.value = leaderboard
  })
  getSocket().on('lobby:update', (update) => {
    session.value = update
  })
})

onUnmounted(() => {
  getSocket().off('game:finished')
  getSocket().off('lobby:update')
})
</script>

<template>
  <div class="page">
    <div class="card panel">
      <p class="eyebrow">Adventure results</p>
      <h1>{{ session?.quizTitle || 'Leaderboard' }}</h1>
      <p>Top heroes are ranked by score, then by who finished first.</p>
      <LeaderboardPanel :players="players" :highlight-id="me?.playerId" />
      <GameButton @click="leave">View game history</GameButton>
      <GameButton variant="ghost" @click="router.push('/student')">Student home</GameButton>
    </div>
  </div>
</template>

<style scoped>
.page {
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: 1rem;
  background: linear-gradient(180deg, #1b1038, #3a1a5c);
}
.card {
  width: min(680px, 100%);
  padding: 1.3rem;
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
  text-align: center;
}
.eyebrow {
  letter-spacing: 0.16em;
  text-transform: uppercase;
  font-size: 0.75rem;
  color: #ffe9a8;
}
</style>
