<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import GameButton from '../../components/ui/GameButton.vue'
import { api, setStudentSession } from '../../lib/api.js'

const router = useRouter()
const name = ref('')
const email = ref('')
const password = ref('')
const error = ref('')

async function register() {
  error.value = ''
  try {
    const { token, student } = await api('/api/student/register', {
      method: 'POST',
      auth: 'none',
      body: { name: name.value, email: email.value, password: password.value },
    })
    setStudentSession(token, student)
    router.replace('/student')
  } catch (err) {
    error.value = err.message
  }
}
</script>

<template>
  <div class="auth">
    <form class="card panel" @submit.prevent="register">
      <p class="eyebrow">Student portal</p>
      <h1>Create account</h1>
      <label>Name <input v-model="name" /></label>
      <label>Email <input v-model="email" type="email" /></label>
      <label>Password <input v-model="password" type="password" /></label>
      <p v-if="error" class="error">{{ error }}</p>
      <GameButton size="lg" @click="register">Sign up</GameButton>
      <button type="button" class="link" @click="router.push('/login')">Already have an account?</button>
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
.link { color: #ffe9a8; text-decoration: underline; text-align: center; }
</style>
