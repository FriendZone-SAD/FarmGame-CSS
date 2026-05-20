<template>
  <div class="bg-white border-b border-stone-200 px-4 py-3 flex items-center justify-between">
    <div class="flex items-center gap-2 text-stone-900 font-semibold">
      <CurrencyDollarIcon class="w-6 h-6 text-yellow-500" />
      <span class="text-lg">{{ state.gold }} <span class="text-stone-500 font-normal text-sm ml-0.5">Gold</span></span>
    </div>
    <div class="flex items-center gap-4 text-sm text-stone-700">
      <div class="flex items-center gap-1.5 bg-stone-100 px-2 py-1 rounded-md border border-stone-200">
        <ArchiveBoxIcon class="w-4 h-4 text-stone-500" />
        <span class="font-medium">{{ totalProduce }}</span>
      </div>
      <div class="flex items-center gap-1.5 bg-stone-100 px-2 py-1 rounded-md border border-stone-200">
        <SparklesIcon class="w-4 h-4 text-stone-500" />
        <span class="font-medium">{{ totalSeeds }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useGameStore } from '../composables/useGameStore'
import { CurrencyDollarIcon, ArchiveBoxIcon, SparklesIcon } from '@heroicons/vue/24/solid'

const { state } = useGameStore()

const totalSeeds = computed(() => {
  return Object.values(state.seeds).reduce((a, b) => a + b, 0)
})

const totalProduce = computed(() => {
  return Object.values(state.inventory).reduce((a, b) => a + b, 0)
})
</script>
