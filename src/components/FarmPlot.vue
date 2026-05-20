<template>
  <div @click="handleClick" role="button" tabindex="0"
    class="relative w-full aspect-square flex flex-col items-center justify-center cursor-pointer transition-transform active:scale-95 group">
    <!-- Dynamic Plot Image -->
    <img :src="currentPlotImage" alt="Farm Plot"
      class="absolute inset-0 w-full h-full object-contain pointer-events-none scale-125 transition-all"
      :class="isReady ? 'animate-bounce drop-shadow-md' : 'drop-shadow-sm', plot" />

    <div class="relative z-10 flex flex-col items-center justify-end w-full h-full pb-2">
      <template v-if="!plot">
        <span
          class="text-white/50 font-bold text-3xl drop-shadow-md opacity-0 hover:opacity-100 transition-opacity mb-2">+</span>
      </template>

      <template v-else-if="seedDef">
        <div v-if="!isReady"
          class="rounded px-1.5 py-0.5 backdrop-blur-sm shadow-sm border mb-2"
          :class="plot?.hasWorm ? 'bg-red-500 text-white animate-bounce border-red-400' : 'bg-white/90 border-stone-100'">
          <div v-if="plot?.hasWorm" class="absolute inset-0 pointer-events-none">
            <span class="absolute text-xl top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 worm-walk">🐛</span>
          </div>
          <CountdownTimer :plantedAt="plot.plantedAt" :growthTime="plot.growthTime" :hasWorm="plot.hasWorm" />
        </div>
        <span v-else-if="isReady && !plot.hasWorm"
          class="bg-green-500 px-2 py-0.5 rounded text-white font-bold text-xs tracking-tight shadow-md border border-green-400 mb-2">เก็บเกี่ยว</span>
        <span v-else-if="isReady && plot.hasWorm"
          class="bg-red-500 px-2 py-0.5 rounded text-white font-bold text-xs tracking-tight shadow-md border border-red-400 mb-2">เก็บทิ้ง</span>
      </template>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { SEEDS } from '../data/seeds'
import CountdownTimer from './CountdownTimer.vue'
import { useGameStore } from '../composables/useGameStore'
import plotImg from '../assets/plot.png'

const props = defineProps({
  plot: { type: Object, default: null },
  plotIndex: { type: Number, required: true }
})

const emit = defineEmits(['select'])
const { harvestPlot, removeWorm } = useGameStore()

const seedDef = computed(() => {
  if (!props.plot) return null
  return SEEDS.find(s => s.id === props.plot.seedId)
})

const isReady = computed(() => {
  if (!props.plot) return false
  return props.plot.ready
})

const getImageUrl = (seedId, state) => {
  return new URL(`../assets/${seedId}/${state}.png`, import.meta.url).href
}

const currentPlotImage = computed(() => {
  if (!props.plot || !seedDef.value) return plotImg
  return getImageUrl(seedDef.value.id, isReady.value ? 'full' : 'grow')
})

function handleClick() {
  if (!props.plot) {
    emit('select', props.plotIndex)
  } else if (isReady.value) {
    harvestPlot(props.plotIndex)
  } else if (props.plot.hasWorm) {
    removeWorm(props.plotIndex) // when click the plot and it have worm use the removeWorm function
  }
}

</script>
