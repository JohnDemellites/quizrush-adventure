<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import BattleScreen from '../components/screens/BattleScreen.vue'
import ResultsScreen from '../components/screens/ResultsScreen.vue'
import LeaderboardPanel from '../components/game/LeaderboardPanel.vue'
import { buildAdventureFromQuiz } from '../data/adventure.js'
import { DEFAULT_HERO } from '../data/hero.js'
import { CHARACTERS } from '../data/heroes.js'
import { SCREEN } from '../game/constants.js'
import { useGame } from '../game/useGame.js'
import { emitAck, getSocket } from '../lib/socket.js'
import { getStudentToken } from '../lib/api.js'
import { clearPlayerSession, loadPlayerSession } from '../lib/playerSession.js'

const route = useRoute()
const router = useRouter()
const waiting = ref(false)
const leaderboard = ref([])
const playerId = ref('')
const error = ref('')

function leaveHome() {
  clearPlayerSession()
  router.push('/student')
}

const game = useGame({
  onProgress(payload) {
    getSocket().emit('student:progress', payload)
  },
  onFinish(payload) {
    getSocket().emit('student:finished', payload)
    waiting.value = true
  },
})

function applyStart(adventureSnapshot, player) {
  const character = CHARACTERS[player.character] || CHARACTERS.boy
  game.startGame({
    adventure: buildAdventureFromQuiz(adventureSnapshot),
    hero: {
      ...DEFAULT_HERO,
      name: player.name,
      title: character.title,
      art: character.art,
    },
    restore: player.gameState || undefined,
  })
}

onMounted(async () => {
  const saved = loadPlayerSession()
  if (!saved?.reconnectToken) {
    router.replace(`/join/${route.params.code}`)
    return
  }

  try {
    const reply = await emitAck('student:join', {
      reconnectToken: saved.reconnectToken,
      studentToken: getStudentToken(),
    })
    playerId.value = reply.player.id
    if (reply.session.status === 'lobby') {
      router.replace(`/lobby/${reply.session.code}`)
      return
    }
    if (reply.session.status === 'finished') {
      router.replace(`/results/${reply.session.code}`)
      return
    }
    if (reply.player.finished) {
      waiting.value = true
      return
    }
    applyStart(reply.adventure, reply.player)
  } catch (err) {
    error.value = err.message
  }

  getSocket().on('game:finished', ({ leaderboard: rows }) => {
    leaderboard.value = rows
    router.replace(`/results/${route.params.code}`)
  })
  getSocket().on('game:waiting', ({ leaderboard: rows }) => {
    leaderboard.value = rows
    waiting.value = true
  })
})

onUnmounted(() => {
  getSocket().off('game:finished')
  getSocket().off('game:waiting')
})
</script>

<template>
  <div v-if="error" class="center panel">{{ error }}</div>

  <BattleScreen
    v-else-if="game.state.screen === SCREEN.battle && !waiting"
    :state="game.state"
    @begin-battle="game.beginBattle"
    @answer="game.submitAnswer"
  />

  <div v-else-if="waiting" class="center">
    <ResultsScreen
      v-if="game.state.screen === SCREEN.results"
      :state="game.state"
      :show-replay="false"
      @home="leaveHome"
    />
    <div class="wait panel">
      <h2>Waiting for classmates...</h2>
      <p>The leaderboard appears when everyone finishes.</p>
      <LeaderboardPanel :players="leaderboard" :highlight-id="playerId" />
    </div>
  </div>
</template>

<style scoped>
.center {
  min-height: 100dvh;
  padding: 1rem;
}
.wait {
  max-width: 640px;
  margin: 1rem auto;
  padding: 1rem;
  text-align: center;
}
</style>
