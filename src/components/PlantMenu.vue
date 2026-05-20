<template>
  <div class="fixed inset-0 z-50 flex items-end justify-center pointer-events-none">
    <div class="fixed inset-0 bg-stone-900/40 pointer-events-auto transition-opacity" @click="$emit('close')"></div>
    <div class="bg-white w-full max-w-sm rounded-t-2xl shadow-xl pointer-events-auto flex flex-col transition-transform transform translate-y-0 z-10 pb-10">
      <div class="p-4 border-b border-stone-200 flex justify-between items-center">
        <h2 class="text-lg font-semibold text-stone-900 tracking-tight">เลือกเมล็ดพันธุ์</h2>
        <button @click="$emit('close')" class="text-stone-500 hover:text-stone-700 p-1">
          <XMarkIcon class="w-6 h-6" />
        </button>
      </div>
      <div class="p-4 flex flex-col gap-3 max-h-80 overflow-y-auto">
        <template v-for="seed in availableSeeds" :key="seed.id">
          <button 
            @click="handlePlant(seed.id)"
            class="flex items-center p-3 rounded-xl border border-stone-200 hover:bg-stone-50 transition-colors w-full text-left"
          >
            <div 
              class="w-10 h-10 rounded-full flex shrink-0 items-center justify-center mr-3 shadow-sm"
              :class="seed.color"
            >
              <component :is="iconMap[seed.icon]" class="w-6 h-6 text-white" />
            </div>
            <div class="grow min-w-0">
              <div class="font-medium text-stone-900 truncate">{{ seed.name }}</div>
              <div class="text-sm text-stone-500 truncate">เวลาปลูก: <span class="font-medium text-stone-700">{{ formatTime(seed.growthTime) }}</span></div>
            </div>
            <div class="ml-3 shrink-0 flex items-center justify-center bg-stone-100 px-3 py-1 rounded-full border border-stone-200">
              <span class="text-sm font-semibold text-stone-800">x{{ state.seeds[seed.id] }}</span>
            </div>
          </button>
        </template>
        <div v-if="availableSeeds.length === 0" class="text-center py-6 text-stone-500">
          คุณไม่มีเมล็ดพันธุ์เหลือเลย
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { SEEDS } from '../data/seeds'
import { useGameStore } from '../composables/useGameStore'
import { XMarkIcon, SparklesIcon, BoltIcon, FireIcon, SunIcon, GlobeAltIcon } from '@heroicons/vue/24/outline'

const iconMap = {
  SparklesIcon, BoltIcon, FireIcon, SunIcon, GlobeAltIcon
}

const props = defineProps({
  plotIndex: { type: Number, required: true }
})

const emit = defineEmits(['close'])
const { state, plantSeed } = useGameStore()

const availableSeeds = computed(() => {
  return SEEDS.filter(s => state.seeds[s.id] > 0)
})

function formatTime(seconds) {
  if (seconds >= 60) {
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return s > 0 ? `${m}m ${s}s` : `${m}m`
  }
  return `${seconds}s`
}

function handlePlant(seedId) {
  plantSeed(props.plotIndex, seedId)
  emit('close')
}
</script>
