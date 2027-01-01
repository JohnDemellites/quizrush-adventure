<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import GameButton from '../components/ui/GameButton.vue'
import { api, clearSession, clearStudentSession, setSession, setStudentSession } from '../lib/api.js'

const router = useRouter()
const role = ref('student')
const name = ref('')
const email = ref('')
const password = ref('')
const error = ref('')

async function signup() {
  error.value = ''
  try {
    if (role.value === 'teacher') {
      const { token, teacher } = await api('/api/auth/register', {
        method: 'POST',
        auth: 'none',
        body: { name: name.value, email: email.value, password: password.value },
      })
      clearStudentSession()
      setSession(token, teacher)
      router.replace('/teacher')
      return
    }

    const { token, student } = await api('/api/student/register', {
      method: 'POST',
      auth: 'none',
      body: { name: name.value, email: email.value, password: password.value },
    })
    clearSession()
    setStudentSession(token, student)
    router.replace('/student')
  } catch (err) {
    error.value = err.message
  }
}
</script>

<template>
  <div class="auth">
    <form class="card panel" @submit.prevent="signup">
      <p class="eyebrow">Welcome</p>
      <h1>Sign up</h1>
      <label>
        I am a
        <select v-model="role">
          <option value="student">Student</option>
          <option value="teacher">Teacher</option>
        </select>
      </label>
      <label>Name <input v-model="name" autocomplete="name" /></label>
      <label>Email <input v-model="email" type="email" autocomplete="username" /></label>
      <label>Password <input v-model="password" type="password" autocomplete="new-password" /></label>
      <p v-if="error" class="error">{{ error }}</p>
      <GameButton size="lg" @click="signup">Sign up</GameButton>
      <button type="button" class="link" @click="router.push('/login')">Already have an account?</button>
      <button type="button" class="link" @click="router.push('/')">Back</button>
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
  padding: 1.4rem;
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
input, select {
  border: 2px solid rgba(255, 255, 255, 0.2);
  background: rgba(0, 0, 0, 0.28);
  color: white;
  border-radius: 12px;
  padding: 0.7rem 0.8rem;
  font: inherit;
}
.error { color: #ffb3c1; }
.link { color: #ffe9a8; text-decoration: underline; text-align: center; }
</style>
