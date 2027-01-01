<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api, clearSession, getStoredTeacher } from '../../lib/api.js'

const router = useRouter()
const route = useRoute()
const teacher = computed(() => getStoredTeacher())

const links = [
  { label: 'Quizzes', to: '/teacher', match: (path) => path === '/teacher' || path.startsWith('/teacher/quizzes') },
  { label: 'Recent games', to: '/teacher/games', match: (path) => path.startsWith('/teacher/games') || path.startsWith('/teacher/sessions') },
  { label: 'Question Database', to: '/teacher/question-bank', match: (path) => path.startsWith('/teacher/question-bank') },
]

async function logout() {
  try {
    await api('/api/auth/logout', { method: 'POST' })
  } catch {
    // Still clear the local session.
  }
  clearSession()
  router.push('/login')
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
    <div class="body">
      <aside class="sidebar">
        <nav>
          <button
            v-for="link in links"
            :key="link.to"
            type="button"
            :class="{ active: link.match(route.path) }"
            @click="router.push(link.to)"
          >
            {{ link.label }}
          </button>
        </nav>
      </aside>
      <main>
        <router-view />
      </main>
    </div>
  </div>
</template>

<style scoped>
.teacher-shell {
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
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
.body {
  flex: 1;
  display: grid;
  grid-template-columns: 230px 1fr;
  min-height: 0;
}
.sidebar {
  padding: 1.1rem 0.9rem;
  border-right: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(10, 5, 22, 0.55);
}
nav {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}
nav button {
  text-align: left;
  padding: 0.65rem 0.75rem;
  border-radius: 12px;
  color: #ffe9a8;
}
nav button.active {
  background: rgba(255, 201, 77, 0.16);
  color: #fff7e6;
}
main {
  min-width: 0;
  padding: 1.1rem;
}

@media (max-width: 800px) {
  .body {
    grid-template-columns: 1fr;
  }
  .sidebar {
    border-right: 0;
    border-bottom: 1px solid rgba(255, 255, 255, 0.12);
  }
  nav {
    flex-direction: row;
    flex-wrap: wrap;
  }
}
</style>
