<script setup>
import { onMounted, onUnmounted } from 'vue'
import { soundOn, toggleSound } from './game/audio.js'
import { musicBlocked, startBackgroundMusic } from './game/music.js'

async function unlockMusic() {
  if (!soundOn.value) return
  await startBackgroundMusic()
}

onMounted(() => {
  startBackgroundMusic()
  window.addEventListener('pointerdown', unlockMusic)
  window.addEventListener('keydown', unlockMusic)
})

onUnmounted(() => {
  window.removeEventListener('pointerdown', unlockMusic)
  window.removeEventListener('keydown', unlockMusic)
})
</script>

<template>
  <div class="app">
    <button class="sound-toggle" type="button" :aria-pressed="soundOn" @click="toggleSound">
      {{ soundOn ? '🔊' : '🔇' }}
      <span class="sr-only">Toggle sound</span>
    </button>
    <button v-if="musicBlocked && soundOn" class="music-unlock" type="button" @click="unlockMusic">
      Tap to play music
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

.music-unlock {
  position: fixed;
  left: 50%;
  bottom: 0.85rem;
  transform: translateX(-50%);
  z-index: 40;
  padding: 0.55rem 0.95rem;
  border-radius: 999px;
  background: rgba(10, 5, 22, 0.78);
  border: 2px solid rgba(255, 201, 77, 0.55);
  color: #ffe9a8;
  font-size: 0.88rem;
}
</style>
