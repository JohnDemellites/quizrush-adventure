<script setup>
import { useRouter } from 'vue-router'
import GameButton from '../../components/ui/GameButton.vue'
import { getStoredStudent } from '../../lib/api.js'

const router = useRouter()
const student = getStoredStudent()
</script>

<template>
  <div class="dash panel">
    <p class="eyebrow">Student home</p>
    <h1>Hi, {{ student?.name || 'adventurer' }}!</h1>
    <p>You can join a teacher's game and review the adventures you already played.</p>
    <div class="actions">
      <GameButton size="lg" @click="router.push('/join')">Join a Game</GameButton>
      <GameButton variant="soft" size="lg" @click="router.push('/student/history')">Game History</GameButton>
    </div>
  </div>
</template>

<style scoped>
.dash {
  padding: 1.4rem;
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 0.7rem;
}
.eyebrow {
  letter-spacing: 0.16em;
  text-transform: uppercase;
  font-size: 0.75rem;
  color: #ffe9a8;
}
.actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.7rem;
  margin-top: 0.4rem;
}
</style>
