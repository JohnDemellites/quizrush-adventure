<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { api, clearStudentSession, getStoredStudent } from '../../lib/api.js'

const router = useRouter()
const student = computed(() => getStoredStudent())

async function logout() {
  try {
    await api('/api/student/logout', { method: 'POST', auth: 'student' })
  } catch {
    // Still clear the local session.
  }
  clearStudentSession()
  router.push('/login')
}
</script>

<template>
  <div class="student-shell">
    <header class="bar">
      <button type="button" class="brand" @click="router.push('/student')">QuizRush Student</button>
      <nav>
        <button type="button" @click="router.push('/student')">Home</button>
        <button type="button" @click="router.push('/join')">Join a Game</button>
        <button type="button" @click="router.push('/student/history')">History</button>
      </nav>
      <div class="right">
        <span>{{ student?.name }}</span>
        <button type="button" @click="logout">Log out</button>
      </div>
    </header>
    <main>
      <router-view />
    </main>
  </div>
</template>

<style scoped>
.student-shell {
  min-height: 100dvh;
  background: linear-gradient(180deg, #1b1038, #2a1550 50%, #1b1038);
}
.bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
  padding: 0.9rem 1.1rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(10, 5, 22, 0.45);
}
.brand {
  font-family: var(--font-display);
  font-size: 1.2rem;
  color: var(--gold);
}
nav, .right {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  font-size: 0.9rem;
}
nav button, .right button {
  color: #ffe9a8;
}
main {
  max-width: 900px;
  margin: 0 auto;
  padding: 1.1rem;
}
</style>
