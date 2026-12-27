<script setup>
import { computed } from 'vue'
import BattleStage from '../battle/BattleStage.vue'
import EncounterIntro from '../battle/EncounterIntro.vue'
import FeedbackBanner from '../battle/FeedbackBanner.vue'
import FighterCard from '../battle/FighterCard.vue'
import ProgressTrail from '../battle/ProgressTrail.vue'
import QuestionPanel from '../battle/QuestionPanel.vue'
import { PHASE, SECONDS_PER_QUESTION } from '../../game/constants.js'

const props = defineProps({
  /** The reactive game state from useGame(). */
  state: { type: Object, required: true },
})

const emit = defineEmits(['beginBattle', 'answer'])

const encounter = computed(() => props.state.adventure.encounters[props.state.encounterIndex])
const creature = computed(() => encounter.value.creature)
const question = computed(() => encounter.value.questions[props.state.questionIndex])
const timeRatio = computed(() => props.state.timeLeft / SECONDS_PER_QUESTION)
const revealed = computed(() => props.state.phase !== PHASE.question && props.state.lastResult !== null)
const answerable = computed(() => props.state.phase === PHASE.question)
</script>

<template>
  <div class="battle-screen">
    <div class="topbar">
      <ProgressTrail
        :encounters="props.state.adventure.encounters"
        :current-index="props.state.encounterIndex"
        :defeated="props.state.defeatedCreatures"
      />
      <div class="meters">
        <span class="score">⭐ {{ props.state.score }}</span>
        <span v-if="props.state.streak > 1" class="streak">🔥 {{ props.state.streak }} streak</span>
      </div>
    </div>

    <div class="hud">
      <FighterCard
        :name="props.state.hero.name"
        :title="props.state.hero.title"
        :hp="props.state.hero.hp"
        :max-hp="props.state.hero.maxHp"
        :art="props.state.hero.art"
        :shields="props.state.hero.shields"
        side="hero"
        accent="#5ec8ff"
        :hurt="props.state.heroAction === 'hurt'"
      />
      <span class="versus">VS</span>
      <FighterCard
        :name="creature.name"
        :title="creature.title"
        :hp="props.state.monsterHp"
        :max-hp="props.state.monsterMaxHp"
        :art="creature.art"
        side="enemy"
        :accent="creature.palette.primary"
        :hurt="props.state.monsterAction === 'hurt'"
      />
    </div>

    <div class="stage-wrap">
      <BattleStage
        :creature="creature"
        :hero-name="props.state.hero.name"
        :hero-art="props.state.hero.art"
        :hero-action="props.state.heroAction"
        :monster-action="props.state.monsterAction"
        :floating-damage="props.state.floatingDamage"
        :encounter-outcome="props.state.encounterOutcome"
      />

      <EncounterIntro
        v-if="props.state.phase === PHASE.intro"
        :creature="creature"
        :encounter-number="props.state.encounterIndex + 1"
        :encounter-total="props.state.adventure.encounters.length"
        :question-count="encounter.questions.length"
        @begin="emit('beginBattle')"
      />
    </div>

    <FeedbackBanner :feedback="props.state.feedback" />

    <QuestionPanel
      v-if="question && props.state.phase !== PHASE.intro"
      :question="question"
      :question-number="question.number"
      :total-questions="props.state.adventure.totalQuestions"
      :selected-choice="props.state.selectedChoice"
      :revealed="revealed"
      :answerable="answerable"
      :seconds="props.state.timeLeft"
      :time-ratio="timeRatio"
      @answer="emit('answer', $event)"
    />
  </div>
</template>

<style scoped>
.battle-screen {
  min-height: 100dvh;
  max-width: 1040px;
  margin: 0 auto;
  padding: 0.7rem 0.8rem 1.2rem;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.6rem;
  flex-wrap: wrap;
}

.meters {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 0.85rem;
}

.score,
.streak {
  padding: 0.22rem 0.7rem;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.4);
  border: 1px solid rgba(255, 255, 255, 0.2);
  white-space: nowrap;
}

.streak {
  color: #ffd0a0;
  border-color: rgba(255, 160, 80, 0.6);
}

.hud {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 0.5rem;
}

.versus {
  font-family: var(--font-display);
  font-weight: 800;
  font-size: 1.1rem;
  color: var(--gold);
  text-shadow: 0 2px 0 rgba(0, 0, 0, 0.5);
}

.stage-wrap {
  position: relative;
  display: flex;
  flex: 1;
  min-height: 240px;
}

@media (max-width: 720px) {
  .hud {
    grid-template-columns: 1fr;
    gap: 0.35rem;
  }
  .versus {
    display: none;
  }
  .stage-wrap {
    min-height: 200px;
  }
}

/* Phones: keep the whole battle on one screen, no scrolling to reach answer D. */
@media (max-width: 560px) {
  .battle-screen {
    padding: 0.5rem 0.6rem 0.7rem;
    gap: 0.45rem;
  }
  .stage-wrap {
    min-height: 150px;
  }
}
</style>
