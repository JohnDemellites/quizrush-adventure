<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import GameButton from '../components/ui/GameButton.vue'
import PlayerArt from '../components/art/PlayerArt.vue'
import { CHARACTER_LIST } from '../data/heroes.js'
import { api, getStoredStudent, getStudentToken } from '../lib/api.js'
import { emitAck } from '../lib/socket.js'
import { clearPlayerSession, loadPlayerSession, savePlayerSession } from '../lib/playerSession.js'

const route = useRoute()
const router = useRouter()

const code = ref(String(route.params.code || '').toUpperCase())
const name = ref('')
const character = ref('boy')
const error = ref('')
const loading = ref(false)
const sessionInfo = ref(null)

const inviteReady = computed(() => Boolean(route.params.code))

onMounted(async () => {
  const student = getStoredStudent()
  if (student?.name && !name.value) name.value = student.name.slice(0, 18)

  const saved = loadPlayerSession()
  if (saved?.reconnectToken && (!code.value || saved.code === code.value)) {
    try {
      const reply = await emitAck('student:join', {
        reconnectToken: saved.reconnectToken,
        studentToken: getStudentToken(),
      })
      // A finished game should not trap the student on the old results page.
      if (reply.session.status === 'finished') {
        clearPlayerSession()
      } else {
        savePlayerSession({
          code: reply.session.code,
          reconnectToken: reply.player.reconnectToken,
          playerId: reply.player.id,
          name: reply.player.name,
          character: reply.player.character,
        })
        goNext(reply.session)
        return
      }
    } catch {
      clearPlayerSession()
    }
  }

  if (code.value) await lookup()
})

async function lookup() {
  error.value = ''
  try {
    const { session } = await api(`/api/sessions/code/${code.value}`)
    sessionInfo.value = session
    if (session.status === 'finished') error.value = 'This game has already ended.'
    else if (session.status !== 'lobby') error.value = 'This game has already started.'
  } catch (err) {
    sessionInfo.value = null
    error.value = err.message
  }
}

async function join() {
  error.value = ''
  loading.value = true
  try {
    if (!sessionInfo.value) await lookup()
    if (error.value) return
    const reply = await emitAck('student:join', {
      code: code.value,
      name: name.value,
      character: character.value,
      studentToken: getStudentToken(),
    })
    savePlayerSession({
      code: reply.session.code,
      reconnectToken: reply.player.reconnectToken,
      playerId: reply.player.id,
      name: reply.player.name,
      character: reply.player.character,
    })
    goNext(reply.session)
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}

function goNext(session) {
  if (session.status === 'playing') router.replace(`/game/${session.code}`)
  else if (session.status === 'finished') router.replace(`/results/${session.code}`)
  else router.replace(`/lobby/${session.code}`)
}
</script>

<template>
  <div class="join-page">
    <div class="card panel">
      <p class="eyebrow">Join the adventure</p>
      <h1>Enter the Game</h1>

      <label>
        Game code
        <input v-model="code" maxlength="6" :readonly="inviteReady" @blur="code && lookup()" />
      </label>

      <p v-if="sessionInfo" class="quiz-name">{{ sessionInfo.quizTitle }}</p>

      <label>
        Your nickname
        <input v-model="name" class="nickname" maxlength="18" placeholder="e.g. Tala" />
      </label>

      <div class="chars">
        <button
          v-for="hero in CHARACTER_LIST"
          :key="hero.id"
          type="button"
          class="char"
          :class="{ on: character === hero.id }"
          @click="character = hero.id"
        >
          <div class="preview"><PlayerArt :art="hero.art" /></div>
          <strong>{{ hero.id === 'boy' ? 'Boy' : 'Girl' }}</strong>
          <span>{{ hero.name }}</span>
        </button>
      </div>

      <p v-if="error" class="error">{{ error }}</p>

      <GameButton size="lg" :disabled="loading" @click="join">Join Lobby</GameButton>
      <GameButton variant="ghost" @click="router.push('/student')">Back</GameButton>
    </div>
  </div>
</template>

<style scoped>
.join-page {
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: 1.2rem;
  background: linear-gradient(180deg, #1b1038, #3a1a5c);
}
.card {
  width: min(520px, 100%);
  padding: 1.3rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  text-align: center;
}
.eyebrow {
  letter-spacing: 0.16em;
  text-transform: uppercase;
  font-size: 0.75rem;
  color: #ffe9a8;
}
h1 {
  font-size: 2rem;
}
label {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  text-align: left;
  font-size: 0.85rem;
}
input {
  border: 2px solid rgba(255, 255, 255, 0.2);
  background: rgba(0, 0, 0, 0.28);
  color: white;
  border-radius: 12px;
  padding: 0.7rem 0.8rem;
  font: inherit;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}
input.nickname {
  letter-spacing: normal;
  text-transform: none;
}
.quiz-name {
  color: var(--gold);
  font-family: var(--font-display);
}
.chars {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.7rem;
}
.char {
  padding: 0.7rem;
  border-radius: var(--radius-md);
  border: 2px solid rgba(255, 255, 255, 0.16);
  background: rgba(0, 0, 0, 0.25);
}
.char.on {
  border-color: var(--gold);
  box-shadow: 0 0 18px rgba(255, 201, 77, 0.35);
}
.preview {
  height: 130px;
}
.char strong,
.char span {
  display: block;
}
.char span {
  font-size: 0.78rem;
  opacity: 0.75;
}
.error {
  color: #ffb3c1;
}
</style>
