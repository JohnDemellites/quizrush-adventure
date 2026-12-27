<script setup>
import { soundOn, toggleSound } from './game/audio.js'
</script>

<template>
  <div class="app">
    <button class="sound-toggle" type="button" :aria-pressed="soundOn" @click="toggleSound">
      {{ soundOn ? '🔊' : '🔇' }}
      <span class="sr-only">Toggle sound</span>
    </button>
    <router-view />
  </div>
</template>

<style scoped>
.app {
  position: relative;
  min-height: 100dvh;
}

.sound-toggle {
  position: fixed;
  bottom: 0.7rem;
  right: 0.7rem;
  z-index: 40;
  width: 42px;
  height: 42px;
  display: grid;
  place-items: center;
  font-size: 1.1rem;
  border-radius: 50%;
  background: rgba(10, 5, 22, 0.6);
  border: 2px solid rgba(255, 255, 255, 0.25);
  backdrop-filter: blur(4px);
  transition: transform 0.15s ease;
}

.sound-toggle:hover {
  transform: scale(1.08);
}
</style>
