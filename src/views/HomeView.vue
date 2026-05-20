<template>
  <div class="flex-1 flex flex-col items-center py-6 px-4 bg-cover bg-center bg-fixed"
    :style="{ backgroundImage: `url(${backgroundImage})` }">
    <div class="w-full max-w-md mb-4">
      <WeatherDisplay />
    </div>

    <div class="mb-6 text-center bg-white/85 backdrop-blur-sm px-6 py-3 rounded-2xl shadow-sm border border-white/60">
      <h1 class="text-2xl font-bold tracking-tight text-stone-900">ฟาร์มของคุณ</h1>
      <p class="text-stone-700 font-medium text-sm mt-1">แตะที่แปลงว่างเพื่อปลูกเมล็ดพันธุ์</p>
    </div>
    <FarmGrid class="absolute bottom-10 w-full px-2 " />

    <!-- Seed Pack Section -->
    <div
      class="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm p-4 rounded-2xl shadow-lg border border-white/60 max-w-xs">
      <div class="flex items-center gap-3 mb-3">
        <div
          class="w-10 h-10 rounded-full bg-linear-to-br from-yellow-400 to-orange-500 flex items-center justify-center shadow-sm">
          <GiftIcon class="w-6 h-6 text-white" />
        </div>
        <div>
          <h3 class="font-semibold text-stone-900 text-sm">กล่องเมล็ดพิเศษ</h3>
          <p class="text-xs text-stone-600">สุ่มได้เมล็ดพิเศษ</p>
        </div>
      </div>

      <div v-if="seedPackReady" class="mb-3">
        <button @click="handleOpenSeedPack" :disabled="state.gold < seedPackCost"
          class="w-full py-2 px-3 bg-yellow-500 hover:bg-yellow-400 disabled:bg-stone-300 text-white disabled:text-stone-500 text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2">
          <span>ซื้อ {{ seedPackCost }}g</span>
        </button>
      </div>

      <div v-else class="text-center">
        <p class="text-xs text-stone-500 mb-1">พร้อมใน</p>
        <p class="text-sm font-semibold text-stone-700">{{ formatTime(seedPackCountdown) }}</p>
      </div>

      <div v-if="seedPackMessage && !seedPackReady" class="mt-3 p-2 rounded-lg text-xs" :class="messageClass">
        {{ seedPackMessage }}
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, onMounted, onUnmounted, watch } from 'vue'
import { GiftIcon } from '@heroicons/vue/24/outline'
import FarmGrid from '../components/FarmGrid.vue'
import WeatherDisplay from '../components/WeatherDisplay.vue'
import { useWeatherStore } from '../composables/weatherStore'
import { useGameStore } from '../composables/useGameStore'

const { backgroundImage } = useWeatherStore()

const { state, buySeedPack, isSeedPackAvailable } = useGameStore()
const seedPackCost = 39
const currentTime = ref(Date.now())
const rewardSeed = ref(null)
const seedPackMessage = ref(localStorage.getItem('seedPackMessage') || '')
let timerId = null

const seedPackReady = computed(() => {
  return state.nextSeedPackAt - currentTime.value <= 0
})
const seedPackCountdown = computed(() => Math.max(0, state.nextSeedPackAt - currentTime.value))

const messageClass = computed(() => {
  if (!rewardSeed.value) return 'bg-stone-50 text-stone-700'
  const map = {
    common: 'bg-emerald-50 text-emerald-800 border-emerald-100',
    rare: 'bg-sky-50 text-sky-800 border-sky-100',
    epic: 'bg-violet-50 text-violet-800 border-violet-100',
    legendary: 'bg-amber-50 text-amber-900 border-amber-100',
  }
  return map[rewardSeed.value.rarity] || 'bg-stone-50 text-stone-700'
})

// ฟังก์ชันช่วยแปลงเวลาที่เหลือเป็นรูปแบบที่อ่านง่าย
function formatTime(ms) {
  const totalSeconds = Math.ceil(ms / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${minutes}m ${seconds}s`
}

// ฟังก์ชันจัดการการเปิดกล่องเมล็ดพันธุ์
function handleOpenSeedPack() {
  seedPackMessage.value = ''
  rewardSeed.value = null

  if (!seedPackReady.value) {
    seedPackMessage.value = 'กล่องยังไม่พร้อม กรุณารออีกเล็กน้อย'
    return
  }
  else {
    if (state.gold < seedPackCost) {
      seedPackMessage.value = 'ทองไม่เพียงพอ'
      return
    }

    const reward = buySeedPack()
    if (reward) {
      rewardSeed.value = reward
      seedPackMessage.value = `เปิดกล่องได้: ${reward.name}`
    } else {
      seedPackMessage.value = 'ไม่สามารถเปิดกล่องได้ในตอนนี้'
    }
  }
}

watch(seedPackMessage, (newVal) => {
  if (newVal) {
    localStorage.setItem('seedPackMessage', newVal)
  } else {
    localStorage.removeItem('seedPackMessage')
  }
})

watch(seedPackReady, (ready) => {
  if (ready) {
    seedPackMessage.value = ''
  }
})

onMounted(() => {
  timerId = window.setInterval(() => {
    currentTime.value = Date.now()
  }, 1000)
})

onUnmounted(() => {
  if (timerId) {
    clearInterval(timerId)
  }
})
</script>