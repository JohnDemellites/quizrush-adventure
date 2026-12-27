<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { api, clearSession, getStoredTeacher } from '../../lib/api.js'

const router = useRouter()
const teacher = computed(() => getStoredTeacher())

async function logout() {
  try {
    await api('/api/auth/logout', { method: 'POST' })
  } catch {
    // Still clear the local session.
  }
  clearSession()
  router.push('/teacher/login')
}
</script>

<template>
  <div class="teacher-shell">
    <header class="bar">
      <button type="button" class="brand" @click="router.push('/teacher')">QuizRush Teacher</button>
      <div class="right">
        <span>{{ teacher?.name }}</span>
        <button type="button" @click="logout">Log out</button>
      </div>
    </header>
    <main>
      <router-view />
    </main>
  </div>
</template>

<style scoped>
.teacher-shell {
  min-height: 100dvh;
  background: linear-gradient(180deg, #1b1038, #2a1550 50%, #1b1038);
}
.bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  padding: 0.9rem 1.1rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(10, 5, 22, 0.45);
}
.brand {
  font-family: var(--font-display);
  font-size: 1.2rem;
  color: var(--gold);
}
.right {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  font-size: 0.9rem;
}
.right button {
  color: #ffe9a8;
  text-decoration: underline;
}
main {
  max-width: 1100px;
  margin: 0 auto;
  padding: 1.1rem;
}
</style>
