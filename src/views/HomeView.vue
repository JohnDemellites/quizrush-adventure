<script setup>
import { useRouter } from 'vue-router'
import TitleScreen from '../components/screens/TitleScreen.vue'

const router = useRouter()
</script>

<template>
  <TitleScreen
    @join="router.push('/join')"
    @teacher="router.push('/teacher/login')"
  />
</template>
