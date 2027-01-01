<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PlayerArt from '../components/art/PlayerArt.vue'
import { emitAck, getSocket } from '../lib/socket.js'
import { getStudentToken } from '../lib/api.js'
import { loadPlayerSession } from '../lib/playerSession.js'

const route = useRoute()
const router = useRouter()
const session = ref(null)
const player = ref(null)
const error = ref('')

function onLobby(update) {
  session.value = update
  if (update.status === 'playing') router.replace(`/game/${update.code}`)
  if (update.status === 'finished') router.replace(`/results/${update.code}`)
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
    session.value = reply.session
    player.value = reply.player
    if (reply.session.status === 'playing') router.replace(`/game/${reply.session.code}`)
  } catch (err) {
    error.value = err.message
  }
  getSocket().on('lobby:update', onLobby)
  getSocket().on('game:start', () => router.replace(`/game/${route.params.code}`))
})

onUnmounted(() => {
  getSocket().off('lobby:update', onLobby)
  getSocket().off('game:start')
})
</script>

<template>
  <div class="lobby">
    <div class="card panel">
      <p class="eyebrow">Waiting lobby</p>
      <h1>{{ session?.quizTitle || 'Adventure Lobby' }}</h1>
      <p class="code">Game code {{ session?.code || route.params.code }}</p>

      <div v-if="player" class="me">
        <div class="avatar"><PlayerArt :art="player.character" /></div>
        <div>
          <strong>{{ player.name }}</strong>
          <span>You are ready!</span>
        </div>
      </div>

      <p class="wait">Waiting for your teacher to start the game...</p>

      <ul class="players">
        <li v-for="entry in session?.players || []" :key="entry.id">
          <div class="mini"><PlayerArt :art="entry.character" /></div>
          <span>{{ entry.name }}</span>
          <i :class="{ off: !entry.connected }">{{ entry.connected ? 'online' : 'away' }}</i>
        </li>
      </ul>
      <p v-if="error" class="error">{{ error }}</p>
    </div>
  </div>
</template>

<style scoped>
.lobby {
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: 1rem;
  background: linear-gradient(180deg, #1b1038, #3a1a5c);
}
.card {
  width: min(560px, 100%);
  padding: 1.3rem;
  text-align: center;
}
.eyebrow {
  letter-spacing: 0.16em;
  text-transform: uppercase;
  font-size: 0.75rem;
  color: #ffe9a8;
}
.code {
  font-family: var(--font-display);
  font-size: 1.4rem;
  color: var(--gold);
  letter-spacing: 0.18em;
}
.me {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.8rem;
  margin: 1rem 0;
}
.avatar {
  width: 90px;
  height: 100px;
}
.me span,
.wait {
  opacity: 0.8;
}
.players {
  display: grid;
  gap: 0.45rem;
  margin-top: 0.8rem;
}
.players li {
  display: grid;
  grid-template-columns: 40px 1fr auto;
  align-items: center;
  gap: 0.5rem;
  padding: 0.4rem 0.6rem;
  border-radius: 12px;
  background: rgba(0, 0, 0, 0.28);
  text-align: left;
}
.mini {
  width: 36px;
  height: 40px;
}
.players i {
  font-style: normal;
  font-size: 0.75rem;
  color: var(--leaf);
}
.players i.off {
  color: #ffb3c1;
}
.error {
  color: #ffb3c1;
}
</style>
