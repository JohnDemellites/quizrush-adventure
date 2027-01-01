<script setup>
import { useRouter } from 'vue-router'
import TitleScreen from '../components/screens/TitleScreen.vue'

const router = useRouter()
</script>

<template>
  <TitleScreen
    @teacher="router.push('/login')"
    @signup="router.push('/signup')"
  />
</template>
