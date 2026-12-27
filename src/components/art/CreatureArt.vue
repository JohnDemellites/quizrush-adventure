<script setup>
import TiyanakArt from './creatures/TiyanakArt.vue'
import WhiteLadyArt from './creatures/WhiteLadyArt.vue'
import TikbalangArt from './creatures/TikbalangArt.vue'
import ManananggalArt from './creatures/ManananggalArt.vue'
import KapreArt from './creatures/KapreArt.vue'
import AswangArt from './creatures/AswangArt.vue'

/** Add a creature illustration here and creatures.js can point at it by key. */
const ART = {
  tiyanak: TiyanakArt,
  'white-lady': WhiteLadyArt,
  tikbalang: TikbalangArt,
  manananggal: ManananggalArt,
  kapre: KapreArt,
  aswang: AswangArt,
}

const props = defineProps({
  art: { type: String, required: true },
})
</script>

<template>
  <component :is="ART[props.art] ?? ART.tiyanak" />
</template>
