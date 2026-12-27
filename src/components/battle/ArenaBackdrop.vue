<script setup>
import { computed } from 'vue'

const props = defineProps({
  palette: { type: Object, required: true },
})

const sky = computed(() => {
  const [a, b, c] = props.palette.sky
  return `linear-gradient(180deg, ${a} 0%, ${b} 52%, ${c} 100%)`
})

/** Deterministic sprinkle so the stars don't jump around on every render. */
const stars = Array.from({ length: 42 }, (_, i) => ({
  left: (i * 37.5) % 100,
  top: ((i * 23.7) % 58) + 2,
  size: (i % 3) + 1.5,
  delay: ((i * 0.37) % 3).toFixed(2),
}))

const fireflies = Array.from({ length: 10 }, (_, i) => ({
  left: ((i * 17.3) % 92) + 4,
  bottom: ((i * 13.1) % 34) + 6,
  delay: ((i * 0.6) % 5).toFixed(2),
  duration: 6 + (i % 4),
}))
</script>

<template>
  <div class="backdrop" :style="{ background: sky }">
    <span
      v-for="(star, i) in stars"
      :key="`s${i}`"
      class="star"
      :style="{
        left: star.left + '%',
        top: star.top + '%',
        width: star.size + 'px',
        height: star.size + 'px',
        animationDelay: star.delay + 's',
      }"
    />

    <div class="moon" />

    <svg class="hills" viewBox="0 0 1200 420" preserveAspectRatio="none" aria-hidden="true">
      <path
        d="M0 250 L160 140 L250 220 L360 110 L470 230 L560 170 L700 260 L820 150 L930 240 L1050 160 L1200 250 L1200 420 L0 420z"
        :fill="props.palette.ground"
        opacity="0.55"
      />
      <path
        d="M0 310 L120 240 L230 300 L340 230 L470 310 L600 250 L730 320 L860 245 L990 310 L1110 255 L1200 300 L1200 420 L0 420z"
        :fill="props.palette.ground"
        opacity="0.85"
      />
    </svg>

    <svg class="trees" viewBox="0 0 1200 420" preserveAspectRatio="none" aria-hidden="true">
      <g :fill="props.palette.ground">
        <path d="M90 420 L90 300 q-40 -14 -42 -52 q28 18 42 10 l0 -22 q-36 -16 -30 -52 q26 24 32 18 q6 -34 10 -34 q6 24 10 42 q16 -8 34 -26 q6 36 -34 56 l0 22 q18 8 44 -10 q-6 40 -44 50 l0 118z" opacity="0.9" />
        <path d="M1080 420 L1080 320 q-34 -12 -36 -44 q24 16 36 9 l0 -18 q-30 -14 -26 -44 q22 20 28 15 q5 -28 8 -28 q5 20 9 36 q13 -7 28 -22 q5 30 -29 48 l0 18 q15 7 37 -9 q-5 34 -37 43 l0 96z" opacity="0.8" />
      </g>
    </svg>

    <div class="ground" :style="{ background: props.palette.ground }" />
    <div class="ground-top" :style="{ background: props.palette.primary }" />

    <span
      v-for="(bug, i) in fireflies"
      :key="`f${i}`"
      class="firefly"
      :style="{
        left: bug.left + '%',
        bottom: bug.bottom + '%',
        background: props.palette.secondary,
        animationDelay: bug.delay + 's',
        animationDuration: bug.duration + 's',
      }"
    />

    <div class="vignette" />
  </div>
</template>

<style scoped>
.backdrop {
  position: absolute;
  inset: 0;
  overflow: hidden;
  transition: background 0.8s ease;
}

.star {
  position: absolute;
  border-radius: 50%;
  background: #fff;
  animation: twinkle 3.4s ease-in-out infinite;
}

.moon {
  position: absolute;
  top: 7%;
  right: 9%;
  width: 72px;
  height: 72px;
  border-radius: 50%;
  background: radial-gradient(circle at 36% 34%, #fffdf2, #ffe9a8 62%, #f5c86b);
  box-shadow: 0 0 44px 14px rgba(255, 233, 168, 0.3);
}

.hills,
.trees {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 14%;
  height: 58%;
}

.trees {
  bottom: 12%;
  height: 72%;
}

.ground {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 16%;
  filter: brightness(0.8);
}

.ground-top {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 16%;
  height: 5px;
  opacity: 0.45;
  border-radius: 999px;
  filter: blur(1px);
}

.firefly {
  position: absolute;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  box-shadow: 0 0 12px 4px currentColor;
  opacity: 0.7;
  animation-name: drift;
  animation-timing-function: ease-in-out;
  animation-iteration-count: infinite;
}

.vignette {
  position: absolute;
  inset: 0;
  background: radial-gradient(ellipse at 50% 45%, transparent 45%, rgba(0, 0, 0, 0.5) 100%);
  pointer-events: none;
}

@keyframes drift {
  0%,
  100% {
    transform: translate(0, 0);
    opacity: 0.25;
  }
  50% {
    transform: translate(26px, -34px);
    opacity: 0.95;
  }
}
</style>
