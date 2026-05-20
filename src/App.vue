<template>
  <div class="min-h-dvh bg-stone-100 flex flex-col font-sans">
    <div class="sticky top-0 z-40 shadow-sm flex flex-col">
      <InventoryBar />
      <nav class="bg-white border-b border-stone-200 flex items-center p-2">

        <div class="flex-1"></div>

        <div class="flex justify-center gap-2">
          <router-link to="/" class="flex items-center justify-center gap-2 p-2 px-6 rounded-lg transition-colors"
            :class="$route.path === '/' ? 'text-green-700 bg-green-50' : 'text-stone-500 hover:bg-stone-50 hover:text-stone-700'">
            <MapIcon class="w-5 h-5" />
            <span class="text-sm font-medium">ฟาร์ม</span>
          </router-link>

          <router-link to="/shop" class="flex items-center justify-center gap-2 p-2 px-6 rounded-lg transition-colors"
            :class="$route.path === '/shop' ? 'text-green-700 bg-green-50' : 'text-stone-500 hover:bg-stone-50 hover:text-stone-700'">
            <ShoppingCartIcon class="w-5 h-5" />
            <span class="text-sm font-medium">ตลาด</span>
          </router-link>
        </div>

        <!-- right -->
        <div class="flex-1 flex justify-end">
          <!-- ✅ เปลี่ยน isStarted → hasStartedAudio -->
          <button v-if="hasStartedAudio" @click="toggleMute" class="p-2 px-4 rounded-lg transition-colors"
            :class="isMuted ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-green-50 text-green-600 hover:bg-green-100'"
            title="Toggle Music">
            <span v-if="!isMuted" class="text-lg">🔊</span>
            <span v-else class="text-lg opacity-50">🔇</span>
          </button>
        </div>

      </nav>
    </div>

    <main class="flex-1 flex flex-col">
      <router-view />
    </main>

    <audio ref="bgmPlayer" :src="farmMusic" loop preload="auto" style="display: none;"></audio>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useGameStore } from './composables/useGameStore'
import InventoryBar from './components/InventoryBar.vue'
import { MapIcon, ShoppingCartIcon } from '@heroicons/vue/24/outline'
import farmMusic from './assets/audio/farm-music.mp3'

//  destructure ครบ
const { loadState, tickPlots } = useGameStore()

const bgmPlayer = ref(null) 
const isMuted = ref(false) 
const hasStartedAudio = ref(false)
let intervalId = null  //  ประกาศ intervalId


const handleFirstInteraction = () => {
  if (hasStartedAudio.value) return
  hasStartedAudio.value = true

  if (bgmPlayer.value) {
    bgmPlayer.value.volume = 0.3
    bgmPlayer.value.play().catch(err => console.log('Autoplay blocked:', err))
  }

  document.removeEventListener('click', handleFirstInteraction)
  document.removeEventListener('touchstart', handleFirstInteraction)
}


const toggleMute = () => {
  isMuted.value = !isMuted.value
  if (bgmPlayer.value) {
    bgmPlayer.value.muted = isMuted.value
  }
}

onMounted(() => {
  loadState()
  intervalId = setInterval(() => tickPlots(), 1000)

  document.addEventListener('click', handleFirstInteraction) 
  document.addEventListener('touchstart', handleFirstInteraction)
})

onUnmounted(() => {
  if (intervalId) clearInterval(intervalId)
  document.removeEventListener('click', handleFirstInteraction)
  document.removeEventListener('touchstart', handleFirstInteraction)
})
</script>