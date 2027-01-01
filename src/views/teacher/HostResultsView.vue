<script setup>
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import GameButton from '../../components/ui/GameButton.vue'
import LeaderboardPanel from '../../components/game/LeaderboardPanel.vue'
import HostMonitor from '../../components/teacher/HostMonitor.vue'
import { api } from '../../lib/api.js'

const route = useRoute()
const router = useRouter()
const session = ref(null)
const leaderboard = ref([])
const monitor = ref(null)
const error = ref('')

onMounted(async () => {
  try {
    const data = await api(`/api/sessions/${route.params.id}`)
    session.value = data.session
    leaderboard.value = data.leaderboard
    monitor.value = data.monitor
  } catch (err) {
    error.value = err.message
  }
})
</script>

<template>
  <div class="results">
    <h1>{{ session?.quizTitle || 'Game results' }}</h1>
    <p v-if="session">Code {{ session.code }} · {{ leaderboard.length }} students</p>
    <p v-if="error" class="error">{{ error }}</p>
    <LeaderboardPanel :players="leaderboard" />
    <HostMonitor :monitor="monitor" />
    <GameButton @click="router.push('/teacher')">Back to dashboard</GameButton>
  </div>
</template>

<style scoped>
.results { display: flex; flex-direction: column; gap: 0.8rem; }
.error { color: #ffb3c1; }
</style>
