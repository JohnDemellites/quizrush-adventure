<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import GameButton from '../../components/ui/GameButton.vue'
import { api, setStudentSession } from '../../lib/api.js'

const router = useRouter()
const route = useRoute()
const email = ref('student@quizrush.ph')
const password = ref('password123')
const error = ref('')

async function login() {
  error.value = ''
  try {
    const { token, student } = await api('/api/student/login', {
      method: 'POST',
      auth: 'none',
      body: { email: email.value, password: password.value },
    })
    setStudentSession(token, student)
    router.replace(route.query.next || '/student')
  } catch (err) {
    error.value = err.message
  }
}
</script>

<template>
  <div class="auth">
    <form class="card panel" @submit.prevent="login">
      <p class="eyebrow">Student portal</p>
      <h1>Ready to play?</h1>
      <label>Email <input v-model="email" type="email" autocomplete="username" /></label>
      <label>Password <input v-model="password" type="password" autocomplete="current-password" /></label>
      <p v-if="error" class="error">{{ error }}</p>
      <GameButton size="lg" @click="login">Log in</GameButton>
      <p class="hint">Demo: student@quizrush.ph / password123</p>
      <button type="button" class="link" @click="router.push('/student/register')">Create a student account</button>
      <button type="button" class="link" @click="router.push('/teacher/login')">Teacher login</button>
      <button type="button" class="link" @click="router.push('/')">Back to game</button>
    </form>
  </div>
</template>

<style scoped>
.auth {
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: 1rem;
  background: linear-gradient(180deg, #1b1038, #2a1550);
}
.card {
  width: min(420px, 100%);
  padding: 1.3rem;
  display: flex;
  flex-direction: column;
  gap: 0.7rem;
}
.eyebrow, h1 { text-align: center; }
.eyebrow {
  letter-spacing: 0.16em;
  text-transform: uppercase;
  font-size: 0.75rem;
  color: #ffe9a8;
}
label { display: flex; flex-direction: column; gap: 0.25rem; font-size: 0.85rem; }
input {
  border: 2px solid rgba(255, 255, 255, 0.2);
  background: rgba(0, 0, 0, 0.28);
  color: white;
  border-radius: 12px;
  padding: 0.7rem 0.8rem;
  font: inherit;
}
.error { color: #ffb3c1; }
.hint, .link { text-align: center; font-size: 0.82rem; opacity: 0.8; }
.link { color: #ffe9a8; text-decoration: underline; }
</style>
