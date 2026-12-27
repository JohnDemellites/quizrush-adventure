<script setup>
import HeroArt from '../art/HeroArt.vue'
import CreatureArt from '../art/CreatureArt.vue'
import GameButton from '../ui/GameButton.vue'
import { BESTIARY } from '../../data/creatures.js'
import { DEFAULT_ADVENTURE } from '../../data/adventure.js'
import { DEFAULT_HERO } from '../../data/hero.js'

const emit = defineEmits(['join', 'teacher'])

const lineup = DEFAULT_ADVENTURE.encounters.map((e) => e.creatureId)
const roster = BESTIARY.filter((creature) => lineup.includes(creature.id))

const howToPlay = [
  { icon: '✅', title: 'Answer correctly', text: 'Your hero attacks the creature and takes away its HP.' },
  { icon: '💢', title: 'Answer wrongly', text: 'The creature strikes back and your hero loses HP.' },
  { icon: '⚡', title: 'Answer fast', text: 'Quick answers hit harder and score critical bonus points.' },
  { icon: '🛡', title: 'Build a streak', text: 'Two correct answers in a row earn an Agimat Shield.' },
]
</script>

<template>
  <div class="title-screen">
    <div class="sky">
      <span v-for="i in 30" :key="i" class="star" :style="{
        left: ((i * 41) % 100) + '%',
        top: ((i * 29) % 90) + '%',
        animationDelay: ((i * 0.31) % 3) + 's',
      }" />
    </div>

    <div class="content">
      <header class="hero-block">
        <p class="eyebrow">Educational Quiz Adventure</p>
        <h1>
          <span class="brand">QuizRush</span>
          <span class="sub">Alamat Adventure</span>
        </h1>
        <p class="tagline">
          Journey through Philippine folklore, meet legendary creatures, and defeat them with the
          power of your knowledge!
        </p>

        <div class="hero-figure">
          <div class="glow" />
          <HeroArt />
        </div>

        <p class="hero-name">{{ DEFAULT_HERO.name }} · {{ DEFAULT_HERO.title }}</p>

        <div class="cta-row">
          <GameButton size="lg" @click="emit('teacher')">Login</GameButton>
          <GameButton variant="soft" size="lg" @click="emit('join')">Join a Game</GameButton>
        </div>
      </header>

      <section class="roster">
        <h2>Creatures you will meet</h2>
        <ul>
          <li v-for="creature in roster" :key="creature.id" :style="{ '--accent': creature.palette.primary }">
            <div class="avatar">
              <CreatureArt :art="creature.art" />
            </div>
            <strong>{{ creature.name }}</strong>
            <span>{{ creature.title }}</span>
          </li>
        </ul>
      </section>

      <section class="how">
        <h2>How to play</h2>
        <ul>
          <li v-for="step in howToPlay" :key="step.title">
            <span class="icon">{{ step.icon }}</span>
            <div>
              <strong>{{ step.title }}</strong>
              <p>{{ step.text }}</p>
            </div>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>

<style scoped>
.title-screen {
  position: relative;
  min-height: 100dvh;
  background:
    radial-gradient(ellipse at 50% 0%, rgba(138, 92, 246, 0.45), transparent 60%),
    linear-gradient(180deg, #1b1038 0%, #2a1550 45%, #4b1f5e 100%);
  overflow: hidden;
}

.sky {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.star {
  position: absolute;
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: #fff;
  animation: twinkle 3.2s ease-in-out infinite;
}

.content {
  position: relative;
  max-width: 960px;
  margin: 0 auto;
  padding: 2rem 1.1rem 3rem;
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.hero-block {
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.6rem;
  animation: slide-up 0.5s ease both;
}

.eyebrow {
  font-size: 0.78rem;
  letter-spacing: 0.24em;
  text-transform: uppercase;
  color: #ffe9a8;
  opacity: 0.85;
}

h1 {
  display: flex;
  flex-direction: column;
  line-height: 0.95;
}

.brand {
  font-size: clamp(3rem, 11vw, 5.4rem);
  font-weight: 800;
  background: linear-gradient(180deg, #fff7e6 30%, var(--gold) 70%, var(--gold-deep));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  filter: drop-shadow(0 6px 0 rgba(0, 0, 0, 0.35));
}

.sub {
  font-size: clamp(1.1rem, 4vw, 1.9rem);
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: #ffd0e4;
}

.tagline {
  max-width: 44ch;
  font-size: 0.98rem;
  line-height: 1.5;
  opacity: 0.88;
}

.hero-figure {
  position: relative;
  width: min(230px, 62vw);
  aspect-ratio: 200 / 220;
  animation: float-soft 4s ease-in-out infinite;
}

.glow {
  position: absolute;
  inset: 8% 0 -6%;
  background: radial-gradient(ellipse at 50% 70%, rgba(255, 201, 77, 0.35), transparent 65%);
  filter: blur(6px);
}

.cta-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.7rem;
}

.hero-name {
  font-family: var(--font-display);
  font-weight: 700;
  letter-spacing: 0.06em;
  color: #ffe9a8;
  margin-bottom: 0.3rem;
}

h2 {
  font-size: 1.25rem;
  text-align: center;
  margin-bottom: 0.9rem;
  color: #fff7e6;
}

.roster ul {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(128px, 1fr));
  gap: 0.7rem;
}

.roster li {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.15rem;
  padding: 0.8rem 0.5rem;
  border-radius: var(--radius-md);
  background: rgba(16, 8, 34, 0.55);
  border: 2px solid rgba(255, 255, 255, 0.12);
  transition: transform 0.2s ease, border-color 0.2s ease;
}

.roster li:hover {
  transform: translateY(-4px);
  border-color: var(--accent);
}

.avatar {
  width: 78px;
  height: 86px;
  filter: drop-shadow(0 6px 10px rgba(0, 0, 0, 0.45));
}

.roster strong {
  font-family: var(--font-display);
  font-size: 1rem;
  color: var(--accent);
}

.roster span {
  font-size: 0.7rem;
  opacity: 0.7;
  text-align: center;
  line-height: 1.2;
}

.how ul {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
  gap: 0.7rem;
}

.how li {
  display: flex;
  align-items: flex-start;
  gap: 0.7rem;
  padding: 0.8rem 0.9rem;
  border-radius: var(--radius-md);
  background: rgba(16, 8, 34, 0.5);
  border: 2px solid rgba(255, 255, 255, 0.12);
}

.how .icon {
  font-size: 1.4rem;
  line-height: 1;
}

.how strong {
  font-family: var(--font-display);
  font-size: 1rem;
}

.how p {
  font-size: 0.82rem;
  opacity: 0.8;
  line-height: 1.35;
}
</style>
