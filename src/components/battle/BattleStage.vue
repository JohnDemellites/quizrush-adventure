<script setup>
import { computed } from 'vue'
import ArenaBackdrop from './ArenaBackdrop.vue'
import PlayerArt from '../art/PlayerArt.vue'
import CreatureArt from '../art/CreatureArt.vue'

const props = defineProps({
  creature: { type: Object, required: true },
  heroName: { type: String, required: true },
  heroArt: { type: String, default: 'boy' },
  heroAction: { type: String, default: null }, // attack | hurt
  monsterAction: { type: String, default: null }, // attack | hurt | defeated
  floatingDamage: { type: Object, default: null },
  encounterOutcome: { type: String, default: null },
})

const heroDamage = computed(() =>
  props.floatingDamage?.target === 'hero' ? props.floatingDamage : null
)
const monsterDamage = computed(() =>
  props.floatingDamage?.target === 'monster' ? props.floatingDamage : null
)
</script>

<template>
  <div class="stage">
    <ArenaBackdrop :palette="props.creature.palette" />

    <!-- hero -->
    <div class="slot hero-slot" :class="{ attacking: props.heroAction === 'attack', hurt: props.heroAction === 'hurt' }">
      <div class="sprite">
        <PlayerArt :art="props.heroArt" />
      </div>
      <div class="name-tag">{{ props.heroName }}</div>

      <Transition name="dmg">
        <div v-if="heroDamage" class="damage hero-damage" :class="{ blocked: heroDamage.blocked }">
          {{ heroDamage.blocked ? 'BLOCKED!' : `-${heroDamage.amount}` }}
        </div>
      </Transition>
    </div>

    <!-- creature -->
    <div
      class="slot monster-slot"
      :class="{
        attacking: props.monsterAction === 'attack',
        hurt: props.monsterAction === 'hurt',
        defeated: props.monsterAction === 'defeated',
        fleeing: props.encounterOutcome === 'escaped',
      }"
    >
      <div class="sprite" :style="{ filter: `drop-shadow(0 0 18px ${props.creature.palette.primary}55)` }">
        <CreatureArt :art="props.creature.art" />
      </div>
      <div class="name-tag enemy">{{ props.creature.name }}</div>

      <Transition name="dmg">
        <div v-if="monsterDamage" class="damage monster-damage" :class="{ critical: monsterDamage.critical }">
          <span v-if="monsterDamage.critical" class="crit-label">CRITICAL!</span>
          -{{ monsterDamage.amount }}
        </div>
      </Transition>
    </div>

    <!-- impact effects -->
    <Transition name="fx">
      <div v-if="props.heroAction === 'attack'" class="impact impact-monster">
        <span class="slash" />
        <span class="burst" />
        <span v-for="i in 8" :key="i" class="spark" :style="{ '--a': i * 45 + 'deg' }" />
      </div>
    </Transition>

    <Transition name="fx">
      <div v-if="props.monsterAction === 'attack'" class="impact impact-hero">
        <span class="claw" />
        <span class="burst burst-dark" />
      </div>
    </Transition>

    <Transition name="fx">
      <div v-if="props.encounterOutcome" class="outcome">
        <span v-if="props.encounterOutcome === 'defeated'">{{ props.creature.name }} defeated! 🎉</span>
        <span v-else>{{ props.creature.name }} slipped away...</span>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.stage {
  position: relative;
  width: 100%;
  min-height: 260px;
  flex: 1;
  border-radius: var(--radius-lg);
  overflow: hidden;
  border: 2px solid rgba(255, 255, 255, 0.14);
  box-shadow: inset 0 0 50px rgba(0, 0, 0, 0.45), 0 14px 30px rgba(0, 0, 0, 0.35);
}

.slot {
  position: absolute;
  bottom: 6%;
  width: 36%;
  max-width: 230px;
  display: flex;
  flex-direction: column;
  align-items: center;
  transition: transform 0.25s ease;
}

.hero-slot {
  left: 3%;
}

.monster-slot {
  right: 3%;
}

.sprite {
  width: 100%;
  aspect-ratio: 200 / 220;
  animation: float-soft 3.6s ease-in-out infinite;
}

.monster-slot .sprite {
  animation-duration: 4.4s;
}

/* Creatures face the hero; flipping the svg keeps the slot free to animate. */
.monster-slot .sprite :deep(svg) {
  transform: scaleX(-1);
}

.name-tag {
  margin-top: 0.2rem;
  padding: 0.12rem 0.7rem;
  border-radius: 999px;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 0.78rem;
  background: rgba(10, 5, 22, 0.72);
  border: 1px solid rgba(255, 255, 255, 0.25);
  white-space: nowrap;
}

.name-tag.enemy {
  border-color: rgba(255, 107, 139, 0.6);
}

/* --- action animations --- */
.hero-slot.attacking {
  animation: lunge-right 0.6s cubic-bezier(0.3, 1.4, 0.5, 1);
}

.monster-slot.attacking {
  animation: lunge-left 0.6s cubic-bezier(0.3, 1.4, 0.5, 1);
}

.slot.hurt .sprite {
  animation: shake 0.45s ease, flash-red 0.45s ease;
}

.slot.defeated .sprite {
  animation: fall-down 1.2s ease forwards;
}

.slot.fleeing:not(.defeated) .sprite {
  animation: flee 1.2s ease forwards;
}

@keyframes lunge-right {
  0% {
    transform: translateX(0);
  }
  45% {
    transform: translateX(42%) scale(1.06);
  }
  100% {
    transform: translateX(0);
  }
}

@keyframes lunge-left {
  0% {
    transform: translateX(0);
  }
  45% {
    transform: translateX(-42%) scale(1.06);
  }
  100% {
    transform: translateX(0);
  }
}

@keyframes flash-red {
  0%,
  100% {
    filter: none;
  }
  30% {
    filter: brightness(1.8) saturate(2) drop-shadow(0 0 14px #ff6b6b);
  }
}

@keyframes fall-down {
  0% {
    transform: rotate(0) translateY(0);
    opacity: 1;
  }
  100% {
    transform: rotate(-70deg) translateY(40%);
    opacity: 0;
  }
}

@keyframes flee {
  0% {
    transform: translateX(0);
    opacity: 1;
  }
  100% {
    transform: translateX(60%) scale(0.5);
    opacity: 0;
  }
}

/* --- damage numbers --- */
.damage {
  position: absolute;
  top: -4%;
  font-family: var(--font-display);
  font-weight: 800;
  font-size: clamp(1.4rem, 3.4vw, 2.2rem);
  color: #ff8d8d;
  text-shadow: 0 0 10px rgba(0, 0, 0, 0.7), 0 3px 0 #7a1020;
  pointer-events: none;
  text-align: center;
  line-height: 1;
}

.monster-damage {
  color: #ffe08a;
  text-shadow: 0 0 12px rgba(255, 201, 77, 0.8), 0 3px 0 #a05c00;
}

.monster-damage.critical {
  color: #fff;
  text-shadow: 0 0 16px #ffc94d, 0 3px 0 #d8325a;
}

.crit-label {
  display: block;
  font-size: 0.5em;
  letter-spacing: 0.12em;
  color: var(--rose);
}

.hero-damage.blocked {
  color: var(--sky);
  font-size: clamp(1rem, 2.4vw, 1.5rem);
  text-shadow: 0 0 12px rgba(94, 200, 255, 0.9);
}

.dmg-enter-active {
  animation: rise 1.4s ease-out both;
}

@keyframes rise {
  0% {
    opacity: 0;
    transform: translateY(14px) scale(0.6);
  }
  25% {
    opacity: 1;
    transform: translateY(-6px) scale(1.15);
  }
  100% {
    opacity: 0;
    transform: translateY(-46px) scale(1);
  }
}

/* --- impact effects --- */
.impact {
  position: absolute;
  bottom: 30%;
  width: 120px;
  height: 120px;
  pointer-events: none;
  transform: translate(-50%, 50%);
}

.impact-monster {
  right: 12%;
  bottom: 34%;
  transform: translate(50%, 50%);
}

.impact-hero {
  left: 18%;
  bottom: 34%;
}

.burst {
  position: absolute;
  inset: 20%;
  border-radius: 50%;
  background: radial-gradient(circle, #fff 0%, #ffe9a8 35%, rgba(255, 201, 77, 0) 70%);
  animation: burst 0.5s ease-out both;
}

.burst-dark {
  background: radial-gradient(circle, #fff 0%, #ff8d8d 35%, rgba(216, 50, 90, 0) 72%);
}

.slash {
  position: absolute;
  left: 8%;
  top: 36%;
  width: 84%;
  height: 10px;
  border-radius: 999px;
  background: linear-gradient(90deg, transparent, #fff, transparent);
  transform: rotate(-32deg);
  animation: slash 0.45s ease-out both;
}

.claw {
  position: absolute;
  inset: 24%;
  border-left: 7px solid rgba(255, 141, 141, 0.95);
  border-top: 7px solid rgba(255, 141, 141, 0.95);
  border-radius: 60% 0 0 0;
  transform: rotate(35deg);
  animation: slash 0.5s ease-out both;
}

.spark {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 7px;
  height: 7px;
  margin: -3.5px;
  border-radius: 50%;
  background: #ffe9a8;
  transform: rotate(var(--a)) translateX(0);
  animation: spark 0.6s ease-out both;
}

@keyframes burst {
  0% {
    opacity: 0;
    transform: scale(0.2);
  }
  40% {
    opacity: 1;
    transform: scale(1.1);
  }
  100% {
    opacity: 0;
    transform: scale(1.5);
  }
}

@keyframes slash {
  0% {
    opacity: 0;
    transform: rotate(-32deg) scaleX(0.2);
  }
  40% {
    opacity: 1;
    transform: rotate(-32deg) scaleX(1.1);
  }
  100% {
    opacity: 0;
    transform: rotate(-32deg) scaleX(1.3);
  }
}

@keyframes spark {
  0% {
    opacity: 1;
    transform: rotate(var(--a)) translateX(6px) scale(1);
  }
  100% {
    opacity: 0;
    transform: rotate(var(--a)) translateX(64px) scale(0.3);
  }
}

/* --- outcome ribbon --- */
.outcome {
  position: absolute;
  left: 50%;
  top: 16%;
  transform: translateX(-50%);
  padding: 0.5rem 1.4rem;
  border-radius: 999px;
  font-family: var(--font-display);
  font-weight: 800;
  font-size: clamp(1rem, 2.6vw, 1.5rem);
  white-space: nowrap;
  background: linear-gradient(180deg, rgba(255, 217, 120, 0.95), rgba(227, 155, 27, 0.95));
  color: #3a2208;
  border: 2px solid #fff7e6;
  box-shadow: 0 8px 22px rgba(0, 0, 0, 0.4);
  animation: pop-in 0.45s ease both;
}

.fx-enter-active {
  animation: pop-in 0.3s ease both;
}

.fx-leave-active {
  transition: opacity 0.25s ease;
}

.fx-leave-to {
  opacity: 0;
}

@media (max-width: 720px) {
  .stage {
    min-height: 210px;
  }
  .slot {
    width: 42%;
  }
}

@media (max-width: 560px) {
  .stage {
    min-height: 150px;
  }
  .slot {
    width: 46%;
    bottom: 4%;
  }
}
</style>
