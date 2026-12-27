<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import BattleScreen from '../components/screens/BattleScreen.vue'
import ResultsScreen from '../components/screens/ResultsScreen.vue'
import { useGame } from '../game/useGame.js'
import { SCREEN } from '../game/constants.js'

const router = useRouter()
const game = useGame()

onMounted(() => game.startGame())
</script>

<template>
  <BattleScreen
    v-if="game.state.screen === SCREEN.battle"
    :state="game.state"
    @begin-battle="game.beginBattle"
    @answer="game.submitAnswer"
  />
  <ResultsScreen
    v-else-if="game.state.screen === SCREEN.results"
    :state="game.state"
    @play-again="game.startGame"
    @home="router.push('/')"
  />
</template>
