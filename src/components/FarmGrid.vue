<template>
  <div class="w-full max-w-lg mx-auto">
    <div class="grid grid-cols-4 gap-1 ">
      <FarmPlot 
        v-for="(plot, index) in state.plots" 
        :key="index"
        :plot="plot"
        :plotIndex="index"
        @select="handleSelect"
      />
    </div>
    <PlantMenu 
      v-if="selectedPlotIndex !== null" 
      :plotIndex="selectedPlotIndex" 
      @close="selectedPlotIndex = null" 
    />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useGameStore } from '../composables/useGameStore'
import FarmPlot from './FarmPlot.vue'
import PlantMenu from './PlantMenu.vue'

const { state } = useGameStore()
const selectedPlotIndex = ref(null)

function handleSelect(index) {
  selectedPlotIndex.value = index
}
</script>
