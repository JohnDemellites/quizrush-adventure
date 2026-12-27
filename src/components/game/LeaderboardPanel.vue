<script setup>
import PlayerArt from '../art/PlayerArt.vue'

const props = defineProps({
  players: { type: Array, default: () => [] },
  highlightId: { type: String, default: '' },
})

const MEDALS = { 1: '🥇', 2: '🥈', 3: '🥉' }
</script>

<template>
  <ol class="board">
    <li
      v-for="player in props.players"
      :key="player.id"
      :class="[`rank-${Math.min(player.rank, 4)}`, { me: player.id === props.highlightId }]"
    >
      <span class="place">{{ MEDALS[player.rank] || player.rank }}</span>
      <div class="avatar">
        <PlayerArt :art="player.character" />
      </div>
      <div class="who">
        <strong>{{ player.name }}</strong>
        <span>{{ player.character === 'girl' ? 'Amihan' : 'Bayani' }}</span>
      </div>
      <div class="stats">
        <b>{{ player.score }}</b>
        <span>✅ {{ player.correctCount }} · ❌ {{ player.wrongCount }}</span>
      </div>
    </li>
  </ol>
</template>

<style scoped>
.board {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}

li {
  display: grid;
  grid-template-columns: 42px 52px 1fr auto;
  align-items: center;
  gap: 0.6rem;
  padding: 0.55rem 0.75rem;
  border-radius: var(--radius-md);
  background: rgba(16, 8, 34, 0.62);
  border: 2px solid rgba(255, 255, 255, 0.14);
}

.rank-1 {
  border-color: #ffc94d;
  background: linear-gradient(90deg, rgba(255, 201, 77, 0.28), rgba(16, 8, 34, 0.7));
}
.rank-2 {
  border-color: #d7dde8;
  background: linear-gradient(90deg, rgba(215, 221, 232, 0.2), rgba(16, 8, 34, 0.7));
}
.rank-3 {
  border-color: #d08a4c;
  background: linear-gradient(90deg, rgba(208, 138, 76, 0.22), rgba(16, 8, 34, 0.7));
}
.me {
  box-shadow: 0 0 0 2px rgba(94, 200, 255, 0.7);
}

.place {
  font-family: var(--font-display);
  font-size: 1.3rem;
  text-align: center;
}

.avatar {
  width: 48px;
  height: 52px;
}

.who {
  min-width: 0;
}
.who strong {
  display: block;
  font-family: var(--font-display);
}
.who span,
.stats span {
  font-size: 0.75rem;
  opacity: 0.75;
}

.stats {
  text-align: right;
}
.stats b {
  display: block;
  font-family: var(--font-display);
  font-size: 1.2rem;
  color: var(--gold);
}
</style>
