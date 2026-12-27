<script setup>
import { computed } from 'vue'
import CreatureArt from '../art/CreatureArt.vue'
import HeroArt from '../art/HeroArt.vue'
import GameButton from '../ui/GameButton.vue'
import { getCreature } from '../../data/creatures.js'

const props = defineProps({
  state: { type: Object, required: true },
  showReplay: { type: Boolean, default: true },
})

const emit = defineEmits(['playAgain', 'home'])

const answered = computed(() => props.state.correctCount + props.state.wrongCount)
const accuracy = computed(() =>
  answered.value ? Math.round((props.state.correctCount / answered.value) * 100) : 0
)

const RANKS = [
  { min: 100, badge: '👑', name: 'Alamat Champion', note: 'A perfect run! The creatures of folklore bow to your knowledge.' },
  { min: 80, badge: '🏆', name: 'Bayani ng Alamat', note: 'Outstanding! You are a true hero of the legends.' },
  { min: 60, badge: '⭐', name: 'Brave Adventurer', note: 'Great work! Your courage and knowledge carried you far.' },
  { min: 40, badge: '🌱', name: 'Rising Hero', note: 'Nice effort! Every adventurer grows stronger with practice.' },
  { min: 0, badge: '💪', name: 'Apprentice Explorer', note: 'Good try! Play again and you will go even further.' },
]

const rank = computed(() => RANKS.find((r) => accuracy.value >= r.min))

const headline = computed(() =>
  props.state.outcome === 'victory' ? 'Adventure Complete!' : 'Your hero needs to rest...'
)

const defeated = computed(() => props.state.defeatedCreatures.map((id) => getCreature(id)))

const topicBreakdown = computed(() => {
  const map = new Map()
  props.state.history.forEach((entry) => {
    const row = map.get(entry.topic) ?? { topic: entry.topic, correct: 0, total: 0 }
    row.total += 1
    if (entry.correct) row.correct += 1
    map.set(entry.topic, row)
  })
  return [...map.values()]
})

const stats = computed(() => [
  { icon: '✅', label: 'Correct answers', value: props.state.correctCount },
  { icon: '❌', label: 'Wrong answers', value: props.state.wrongCount },
  { icon: '🎯', label: 'Accuracy', value: `${accuracy.value}%` },
  { icon: '🔥', label: 'Best streak', value: props.state.bestStreak },
  { icon: '👹', label: 'Monsters defeated', value: `${props.state.defeatedCreatures.length} of ${props.state.adventure.encounters.length}` },
  { icon: '❤️', label: 'HP remaining', value: `${props.state.hero.hp} / ${props.state.hero.maxHp}` },
])

const confetti = Array.from({ length: 26 }, (_, i) => ({
  left: (i * 3.9) % 100,
  delay: ((i * 0.23) % 2.4).toFixed(2),
  duration: (2.6 + (i % 5) * 0.4).toFixed(1),
  color: ['#ffc94d', '#ff6b8b', '#5ec8ff', '#4ad07c', '#c08bff'][i % 5],
}))
</script>

<template>
  <div class="results" :class="props.state.outcome">
    <div v-if="props.state.outcome === 'victory'" class="confetti" aria-hidden="true">
      <span
        v-for="(bit, i) in confetti"
        :key="i"
        :style="{
          left: bit.left + '%',
          background: bit.color,
          animationDelay: bit.delay + 's',
          animationDuration: bit.duration + 's',
        }"
      />
    </div>

    <div class="content">
      <header>
        <div class="figure">
          <HeroArt />
        </div>
        <h1>{{ headline }}</h1>
        <p class="rank">
          <span class="badge">{{ rank.badge }}</span>
          <span class="rank-name">{{ rank.name }}</span>
        </p>
        <p class="note">{{ rank.note }}</p>
        <div class="score">
          <span class="score-label">Final Score</span>
          <strong>{{ props.state.score }}</strong>
        </div>
      </header>

      <section class="stats panel">
        <ul>
          <li v-for="stat in stats" :key="stat.label">
            <span class="icon">{{ stat.icon }}</span>
            <strong>{{ stat.value }}</strong>
            <span class="label">{{ stat.label }}</span>
          </li>
        </ul>
      </section>

      <section v-if="defeated.length" class="defeated panel">
        <h2>Creatures defeated</h2>
        <ul>
          <li v-for="creature in defeated" :key="creature.id" :style="{ '--accent': creature.palette.primary }">
            <div class="avatar"><CreatureArt :art="creature.art" /></div>
            <strong>{{ creature.name }}</strong>
          </li>
        </ul>
      </section>

      <section v-if="topicBreakdown.length" class="topics panel">
        <h2>What you learned</h2>
        <ul>
          <li v-for="row in topicBreakdown" :key="row.topic">
            <span class="topic-name">{{ row.topic }}</span>
            <span class="bar">
              <span class="bar-fill" :style="{ width: (row.correct / row.total) * 100 + '%' }" />
            </span>
            <span class="topic-score">{{ row.correct }}/{{ row.total }}</span>
          </li>
        </ul>
      </section>

      <div class="actions">
        <GameButton v-if="props.showReplay" size="lg" @click="emit('playAgain')">🔁 Play Again</GameButton>
        <GameButton variant="ghost" @click="emit('home')">🏠 Back to Title</GameButton>
      </div>

      <p class="encourage">
        Every question you answered made you stronger. Keep exploring the legends of the Philippines!
      </p>
    </div>
  </div>
</template>

<style scoped>
.results {
  position: relative;
  min-height: 100dvh;
  overflow: hidden;
  background:
    radial-gradient(ellipse at 50% 0%, rgba(255, 201, 77, 0.3), transparent 58%),
    linear-gradient(180deg, #1b1038, #35195c 55%, #1b1038);
}

.results.defeat {
  background:
    radial-gradient(ellipse at 50% 0%, rgba(138, 92, 246, 0.3), transparent 58%),
    linear-gradient(180deg, #140b2a, #2a1346 55%, #140b2a);
}

.confetti span {
  position: absolute;
  top: -14px;
  width: 10px;
  height: 16px;
  border-radius: 2px;
  animation-name: fall;
  animation-timing-function: linear;
  animation-iteration-count: infinite;
}

@keyframes fall {
  0% {
    transform: translateY(-20px) rotate(0);
    opacity: 1;
  }
  100% {
    transform: translateY(105vh) rotate(620deg);
    opacity: 0.85;
  }
}

.content {
  position: relative;
  max-width: 880px;
  margin: 0 auto;
  padding: 1.6rem 1rem 2.4rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

header {
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.4rem;
  animation: pop-in 0.5s ease both;
}

.figure {
  width: min(170px, 44vw);
  aspect-ratio: 200 / 220;
  animation: float-soft 3.8s ease-in-out infinite;
}

h1 {
  font-size: clamp(1.7rem, 6vw, 2.8rem);
  color: var(--gold);
  text-shadow: 0 4px 0 rgba(0, 0, 0, 0.4);
}

.rank {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  font-family: var(--font-display);
  font-size: 1.2rem;
  font-weight: 700;
}

.badge {
  font-size: 1.6rem;
}

.rank-name {
  color: #ffd0e4;
}

.note {
  max-width: 46ch;
  font-size: 0.93rem;
  opacity: 0.9;
  line-height: 1.45;
}

.score {
  margin-top: 0.5rem;
  padding: 0.5rem 1.6rem;
  border-radius: var(--radius-md);
  background: rgba(0, 0, 0, 0.38);
  border: 2px solid rgba(255, 201, 77, 0.55);
  display: flex;
  flex-direction: column;
  align-items: center;
}

.score-label {
  font-size: 0.72rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  opacity: 0.75;
}

.score strong {
  font-family: var(--font-display);
  font-size: 2.4rem;
  line-height: 1;
  color: var(--gold);
}

h2 {
  font-size: 1.05rem;
  text-align: center;
  margin-bottom: 0.7rem;
  color: #fff7e6;
}

.stats {
  padding: 1rem;
}

.stats ul {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(126px, 1fr));
  gap: 0.6rem;
}

.stats li {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.1rem;
  padding: 0.7rem 0.4rem;
  border-radius: var(--radius-sm);
  background: rgba(0, 0, 0, 0.3);
}

.stats .icon {
  font-size: 1.2rem;
}

.stats strong {
  font-family: var(--font-display);
  font-size: 1.35rem;
}

.stats .label {
  font-size: 0.72rem;
  opacity: 0.72;
  text-align: center;
}

.defeated {
  padding: 1rem;
}

.defeated ul {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.7rem;
}

.defeated li {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 104px;
  padding: 0.5rem;
  border-radius: var(--radius-sm);
  background: rgba(0, 0, 0, 0.3);
  border: 2px solid var(--accent);
}

.avatar {
  width: 64px;
  height: 70px;
}

.defeated strong {
  font-family: var(--font-display);
  font-size: 0.85rem;
  color: var(--accent);
}

.topics {
  padding: 1rem;
}

.topics li {
  display: grid;
  grid-template-columns: minmax(96px, 1fr) 2fr auto;
  align-items: center;
  gap: 0.6rem;
  padding: 0.3rem 0;
  font-size: 0.84rem;
}

.bar {
  height: 10px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.42);
  overflow: hidden;
}

.bar-fill {
  display: block;
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, var(--leaf), var(--gold));
  transition: width 0.6s ease;
}

.topic-score {
  font-family: var(--font-display);
  font-weight: 700;
  min-width: 36px;
  text-align: right;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.7rem;
  margin-top: 0.3rem;
}

.encourage {
  text-align: center;
  font-size: 0.85rem;
  opacity: 0.75;
  max-width: 48ch;
  margin: 0 auto;
}
</style>
