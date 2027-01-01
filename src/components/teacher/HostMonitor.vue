<script setup>
import { computed, ref } from 'vue'
import PlayerArt from '../art/PlayerArt.vue'

const props = defineProps({
  monitor: { type: Object, default: null },
  live: { type: Boolean, default: false },
})

const tab = ref('overview')
const showTime = ref(false)
const selectedQuestion = ref(0)

const questions = computed(() => props.monitor?.questions || [])
const players = computed(() => props.monitor?.players || [])
const activeQuestion = computed(() => questions.value[selectedQuestion.value] || null)

function accuracyLabel(value) {
  return value == null ? '—' : `${value}%`
}

function resultFor(player, index) {
  return player.results?.[index] || { status: 'pending' }
}

function missList(questionIndex) {
  return players.value.filter((player) => resultFor(player, questionIndex).status === 'incorrect')
}

function pendingList(questionIndex) {
  return players.value.filter((player) => resultFor(player, questionIndex).status === 'pending')
}
</script>

<template>
  <section v-if="monitor" class="monitor panel">
    <div class="toolbar">
      <div class="tabs">
        <button type="button" :class="{ on: tab === 'overview' }" @click="tab = 'overview'">Overview</button>
        <button type="button" :class="{ on: tab === 'questions' }" @click="tab = 'questions'">Questions</button>
      </div>
      <div class="tools">
        <span v-if="live" class="live"><i /> Live</span>
        <label class="toggle">
          Show time taken
          <input v-model="showTime" type="checkbox" />
        </label>
      </div>
    </div>

    <div v-if="tab === 'overview'" class="table-wrap">
      <table>
        <thead>
          <tr>
            <th class="who">Player names</th>
            <th class="score">Score</th>
            <th v-for="question in questions" :key="question.id" class="q">
              <strong>Q{{ question.number }}</strong>
              <span>{{ accuracyLabel(question.accuracy) }}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="!players.length">
            <td :colspan="2 + questions.length" class="empty">Waiting for students to join...</td>
          </tr>
          <tr v-for="player in players" :key="player.id">
            <td class="who">
              <span class="rank">{{ player.rank }}</span>
              <span class="avatar"><PlayerArt :art="player.character" /></span>
              <span class="name">
                {{ player.name }}
                <small>{{ player.connected ? 'online' : 'reconnecting' }}{{ player.finished ? ' · finished' : '' }}</small>
              </span>
            </td>
            <td class="score">
              <strong>{{ player.score }}</strong>
              <span>{{ player.accuracy }}%</span>
            </td>
            <td v-for="(question, index) in questions" :key="`${player.id}-${question.id}`" class="q">
              <span
                class="mark"
                :class="resultFor(player, index).status"
                :title="resultFor(player, index).status"
              >
                <template v-if="resultFor(player, index).status === 'correct'">✓</template>
                <template v-else-if="resultFor(player, index).status === 'incorrect'">✕</template>
              </span>
              <small v-if="showTime && resultFor(player, index).timeTaken != null">
                {{ resultFor(player, index).timeTaken }}s
              </small>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-else class="questions">
      <div class="q-list">
        <button
          v-for="(question, index) in questions"
          :key="question.id"
          type="button"
          :class="{ on: selectedQuestion === index }"
          @click="selectedQuestion = index"
        >
          <strong>Q{{ question.number }}</strong>
          <span>{{ accuracyLabel(question.accuracy) }}</span>
        </button>
      </div>

      <article v-if="activeQuestion" class="q-detail">
        <p class="topic">{{ activeQuestion.topic || 'Question' }} · {{ activeQuestion.attempted }} answered</p>
        <h3>{{ activeQuestion.prompt }}</h3>
        <p class="answer">Correct answer: {{ activeQuestion.choices[activeQuestion.answer] }}</p>
        <p>Class accuracy: {{ accuracyLabel(activeQuestion.accuracy) }}</p>

        <div class="groups">
          <div>
            <h4>Missed it</h4>
            <p v-if="!missList(selectedQuestion).length">No incorrect answers yet.</p>
            <ul>
              <li v-for="player in missList(selectedQuestion)" :key="player.id">{{ player.name }}</li>
            </ul>
          </div>
          <div>
            <h4>Not answered yet</h4>
            <p v-if="!pendingList(selectedQuestion).length">Everyone has answered this question.</p>
            <ul>
              <li v-for="player in pendingList(selectedQuestion)" :key="player.id">{{ player.name }}</li>
            </ul>
          </div>
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped>
.monitor {
  padding: 0.9rem;
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
}
.toolbar {
  display: flex;
  justify-content: space-between;
  gap: 0.8rem;
  flex-wrap: wrap;
  align-items: center;
}
.tabs {
  display: flex;
  gap: 0.35rem;
  padding: 0.25rem;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.28);
}
.tabs button,
.q-list button {
  border: 0;
  background: transparent;
  color: inherit;
  padding: 0.4rem 0.85rem;
  border-radius: 999px;
  cursor: pointer;
}
.tabs button.on,
.q-list button.on {
  background: rgba(255, 201, 77, 0.2);
  color: var(--gold);
}
.tools {
  display: flex;
  align-items: center;
  gap: 0.9rem;
}
.live {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  color: var(--leaf);
  font-size: 0.85rem;
}
.live i {
  width: 0.55rem;
  height: 0.55rem;
  border-radius: 50%;
  background: var(--leaf);
  box-shadow: 0 0 10px var(--leaf);
}
.toggle {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.85rem;
}
.table-wrap {
  overflow: auto;
}
table {
  width: 100%;
  border-collapse: collapse;
  min-width: 720px;
}
th, td {
  padding: 0.45rem 0.4rem;
  text-align: center;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}
th.who, td.who {
  text-align: left;
  min-width: 180px;
}
.q { min-width: 52px; }
th.q span, td.score span, .name small {
  display: block;
  font-size: 0.72rem;
  opacity: 0.75;
  font-weight: 500;
}
td.who {
  display: flex;
  align-items: center;
  gap: 0.45rem;
}
.rank {
  width: 1.2rem;
  opacity: 0.7;
}
.avatar {
  width: 34px;
  height: 38px;
  flex: none;
}
.name { font-weight: 700; }
.mark {
  display: inline-grid;
  place-items: center;
  width: 1.55rem;
  height: 1.55rem;
  border-radius: 50%;
  font-weight: 800;
}
.mark.correct { background: var(--leaf); color: #08351c; }
.mark.incorrect { background: var(--rose); color: white; }
.mark.pending { background: rgba(255, 255, 255, 0.08); }
td.q small {
  display: block;
  font-size: 0.68rem;
  opacity: 0.75;
}
.empty { text-align: center; opacity: 0.75; }
.questions {
  display: grid;
  grid-template-columns: 160px 1fr;
  gap: 0.8rem;
}
.q-list {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
}
.q-list button {
  display: flex;
  justify-content: space-between;
  border-radius: 12px;
  background: rgba(0, 0, 0, 0.22);
}
.q-detail {
  padding: 0.4rem 0.2rem;
}
.topic { font-size: 0.78rem; opacity: 0.75; }
.answer { color: #ffe9a8; }
.groups {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.8rem;
  margin-top: 0.8rem;
}
.groups ul { margin: 0.3rem 0 0; padding-left: 1.1rem; }
@media (max-width: 800px) {
  .questions, .groups { grid-template-columns: 1fr; }
}
</style>
