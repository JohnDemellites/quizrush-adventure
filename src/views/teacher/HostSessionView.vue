<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import QRCode from 'qrcode'
import GameButton from '../../components/ui/GameButton.vue'
import PlayerArt from '../../components/art/PlayerArt.vue'
import HostMonitor from '../../components/teacher/HostMonitor.vue'
import { api, getToken } from '../../lib/api.js'
import { getSocket } from '../../lib/socket.js'

const route = useRoute()
const router = useRouter()
const session = ref(null)
const monitor = ref(null)
const qr = ref('')
const error = ref('')
const copied = ref('')

const inviteUrl = computed(() =>
  session.value ? `${window.location.origin}/join/${session.value.code}` : ''
)
const playing = computed(() => session.value?.status === 'playing')

async function load() {
  const data = await api(`/api/sessions/${route.params.id}`)
  session.value = data.session
  monitor.value = data.monitor
  qr.value = await QRCode.toDataURL(inviteUrl.value, { margin: 1, width: 240 })
  if (data.session.status === 'finished') {
    router.replace(`/teacher/sessions/${session.value.id}/results`)
  }
}

async function copy(text, label) {
  await navigator.clipboard.writeText(text)
  copied.value = label
  setTimeout(() => {
    copied.value = ''
  }, 1500)
}

function downloadQr() {
  const link = document.createElement('a')
  link.href = qr.value
  link.download = `quizrush-${session.value.code}.png`
  link.click()
}

async function start() {
  try {
    const data = await api(`/api/sessions/${session.value.id}/start`, { method: 'POST' })
    session.value = data.session
  } catch (err) {
    error.value = err.message
  }
}

async function endGame() {
  const data = await api(`/api/sessions/${session.value.id}/end`, { method: 'POST' })
  session.value = data.session
  router.push(`/teacher/sessions/${session.value.id}/results`)
}

function onLobby(update) {
  session.value = update
}

function onMonitor(update) {
  monitor.value = update
}

function onFinished() {
  router.push(`/teacher/sessions/${route.params.id}/results`)
}

onMounted(async () => {
  try {
    await load()
    getSocket().emit('teacher:watch', { token: getToken(), sessionId: route.params.id })
    getSocket().on('lobby:update', onLobby)
    getSocket().on('host:monitor', onMonitor)
    getSocket().on('game:finished', onFinished)
  } catch (err) {
    error.value = err.message
  }
})

onUnmounted(() => {
  getSocket().off('lobby:update', onLobby)
  getSocket().off('host:monitor', onMonitor)
  getSocket().off('game:finished', onFinished)
})
</script>

<template>
  <div v-if="session" class="host">
    <div class="head">
      <div>
        <p class="eyebrow">{{ playing ? 'Live game monitor' : 'Live lobby' }}</p>
        <h1>{{ session.quizTitle }}</h1>
        <p>{{ session.status }} · {{ session.players.length }} students · code {{ session.code }}</p>
      </div>
      <div class="actions">
        <GameButton v-if="session.status === 'lobby'" variant="soft" @click="start">Start game</GameButton>
        <GameButton v-if="playing" @click="endGame">End game</GameButton>
        <GameButton variant="ghost" @click="router.push('/teacher')">Dashboard</GameButton>
      </div>
    </div>

    <p v-if="error" class="error">{{ error }}</p>
    <p v-if="copied" class="copied">Copied {{ copied }}</p>

    <HostMonitor v-if="playing" :monitor="monitor" live />

    <div v-else class="grid">
      <section class="panel invite">
        <h2>Invite students</h2>
        <p class="code">{{ session.code }}</p>
        <GameButton variant="ghost" @click="copy(session.code, 'game code')">Copy code</GameButton>
        <p class="url">{{ inviteUrl }}</p>
        <GameButton variant="ghost" @click="copy(inviteUrl, 'invite link')">Copy link</GameButton>
        <img v-if="qr" :src="qr" alt="QR code for the game invite" />
        <GameButton variant="ghost" @click="downloadQr">Download QR</GameButton>
      </section>

      <section class="panel roster">
        <h2>Students in the lobby</h2>
        <p v-if="!session.players.length">Waiting for students to join...</p>
        <ul>
          <li v-for="player in session.players" :key="player.id">
            <div class="avatar"><PlayerArt :art="player.character" /></div>
            <div>
              <strong>{{ player.name }}</strong>
              <span>
                {{ player.connected ? 'online' : 'reconnecting' }}
                · {{ player.correctCount + player.wrongCount }} answered
                · {{ player.score }} pts
                <template v-if="player.finished"> · finished</template>
              </span>
            </div>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>

<style scoped>
.host { display: flex; flex-direction: column; gap: 0.9rem; }
.head { display: flex; justify-content: space-between; gap: 1rem; flex-wrap: wrap; }
.eyebrow { letter-spacing: 0.16em; text-transform: uppercase; font-size: 0.75rem; color: #ffe9a8; }
.actions { display: flex; gap: 0.4rem; flex-wrap: wrap; }
.grid { display: grid; grid-template-columns: 280px 1fr; gap: 0.8rem; }
.invite, .roster { padding: 1rem; display: flex; flex-direction: column; gap: 0.55rem; align-items: center; }
.roster { align-items: stretch; }
.code { font-family: var(--font-display); font-size: 2.2rem; letter-spacing: 0.2em; color: var(--gold); }
.url { font-size: 0.82rem; word-break: break-all; text-align: center; }
.invite img { width: 180px; height: 180px; background: white; border-radius: 12px; padding: 0.4rem; }
.roster ul { display: flex; flex-direction: column; gap: 0.45rem; }
.roster li { display: flex; gap: 0.6rem; align-items: center; padding: 0.4rem; border-radius: 12px; background: rgba(0,0,0,0.25); }
.avatar { width: 42px; height: 46px; }
.roster span { display: block; font-size: 0.78rem; opacity: 0.75; }
.error { color: #ffb3c1; }
.copied { color: var(--leaf); }
@media (max-width: 800px) { .grid { grid-template-columns: 1fr; } }
</style>
