<script setup>
import HeroArt from './HeroArt.vue'
import HeroineArt from './HeroineArt.vue'

const props = defineProps({
  art: { type: String, default: 'boy' },
})
</script>

<template>
  <HeroineArt v-if="props.art === 'girl'" />
  <HeroArt v-else />
</template>
