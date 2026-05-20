<template>
  <div class="bg-linear-to-r from-blue-100 to-blue-50 rounded-lg p-4 mb-4 border border-blue-200">
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-3">
        <span class="text-4xl">{{ currentWeather.emoji }}</span>
        <div>
          <div class="font-semibold text-stone-900">{{ currentWeather.name }}</div>
          <div class="text-sm text-stone-600">{{ currentWeather.description }}</div>
        </div>
      </div>
      <div class="text-right">
        <div class="text-xs text-stone-600 mb-1">ผลต่อการเจริญเติบโต</div>
        <div 
          class="text-lg font-bold"
          :class="currentWeather.multiplier > 1 ? 'text-green-600' : currentWeather.multiplier < 1 ? 'text-red-600' : 'text-stone-600'"
        >
          {{ (currentWeather.multiplier * 100).toFixed(0) }}%
        </div>
        <div class="text-xs text-stone-500 mt-2">
          เปลี่ยนสภาพอากาศใน <span class=" font-bold">{{ formattedTime }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { useWeatherStore } from '../composables/weatherStore'

const { weatherState, changeWeather, getWeatherInfo } = useWeatherStore()
const timeRemaining = ref(60)
let intervalId = null

const currentWeather = computed(() => {
  return getWeatherInfo()
})

onMounted(() => {
  updateTimeRemaining()
  intervalId = setInterval(() => {
    updateTimeRemaining()
  }, 1000)
})

onUnmounted(() => {
  if (intervalId) clearInterval(intervalId)
})

function updateTimeRemaining() {
  const now = Date.now()
  const elapsed = now - (weatherState.weatherChangedAt || 0)
  const weatherCycle = 5 * 60 * 1000
  const remaining = Math.max(0, Math.ceil((weatherCycle - elapsed) / 1000))
  
  if (remaining === 0) {
    changeWeather()
    timeRemaining.value = 24 * 60 * 60
  } else {
    timeRemaining.value = remaining
  }
}

const formattedTime = computed(() => {
  const minutes = Math.floor(timeRemaining.value / 60)
  const seconds = timeRemaining.value % 60

  return `${minutes}m ${seconds.toString().padStart(2, '0')}s`
})
</script>
