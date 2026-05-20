<template>
  <div class="py-6 px-4 w-full max-w-md mx-auto">
    <div class="mb-4 text-center">
      <h1 class="text-2xl font-semibold tracking-tight text-stone-900">ตลาดสินค้า</h1>
    </div>

    <div class="flex bg-stone-200 rounded-lg p-1 mb-6">
      <button 
        @click="activeTab = 'sell'"
        class="flex-1 py-1.5 text-sm font-medium rounded-md transition-colors"
        :class="activeTab === 'sell' ? 'bg-white shadow-sm text-stone-900' : 'text-stone-600 hover:text-stone-800'"
      >
        ขายผลผลิต
      </button>
      <button 
        @click="activeTab = 'buy'"
        class="flex-1 py-1.5 text-sm font-medium rounded-md transition-colors"
        :class="activeTab === 'buy' ? 'bg-white shadow-sm text-stone-900' : 'text-stone-600 hover:text-stone-800'"
      >
        ซื้อเมล็ดพันธุ์
      </button>
    </div>

    <div v-if="activeTab === 'sell'">
      <div v-if="hasProduce" class="flex flex-col gap-3">
        <template v-for="seed in SEEDS" :key="seed.id">
          <div 
            v-if="state.inventory[seed.id] > 0"
            class="bg-white p-4 rounded-xl border border-stone-200 shadow-sm flex items-center justify-between"
          >
            <div class="flex items-center gap-3">
              <div 
                class="w-12 h-12 rounded-full flex shrink-0 items-center justify-center shadow-sm"
                :class="seed.color"
              >
                <component :is="iconMap[seed.icon]" class="w-7 h-7 text-white" />
              </div>
              <div>
                <div class="font-medium text-stone-900">{{ seed.name }}</div>
                <div class="text-sm text-stone-500">มีอยู่: <span class="font-semibold text-stone-700">{{ state.inventory[seed.id] }}</span> ชิ้น</div>
                <div class="text-sm font-medium text-green-700 mt-1">{{ seed.sellPrice }}g / ชิ้น</div>
              </div>
            </div>
            
            <div class="flex flex-col gap-2">
              <button 
                @click="sellOne(seed.id)"
                class="px-3 py-1 bg-stone-200 hover:bg-stone-300 text-stone-800 text-sm font-medium rounded-lg transition-colors cursor-pointer"
              >
                ขาย 1
              </button>
              <button 
                @click="sellAll(seed.id)"
                class="px-3 py-1 bg-green-700 hover:bg-green-600 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
              >
                ขายทั้งหมด
              </button>
            </div>
          </div>
        </template>
      </div>
      
      <div v-else class="text-center py-12 bg-white rounded-xl border border-stone-200 shadow-sm">
        <ArchiveBoxIcon class="w-12 h-12 text-stone-300 mx-auto mb-3" />
        <h3 class="text-stone-500 font-medium tracking-tight">ยังไม่มีผลผลิต</h3>
        <p class="text-stone-400 text-sm mt-1">ปลูกและเก็บเกี่ยวเพิ่มเติมในฟาร์ม</p>
      </div>
    </div>

    <!-- Buy Section -->
    <div v-if="activeTab === 'buy'" class="flex flex-col gap-3">
      <template v-for="seed in marketSeeds" :key="'buy-' + seed.id">
        <div class="bg-white p-4 rounded-xl border border-stone-200 shadow-sm flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div 
              class="w-12 h-12 rounded-full flex shrink-0 items-center justify-center shadow-sm"
              :class="seed.color"
            >
              <component :is="iconMap[seed.icon]" class="w-7 h-7 text-white" />
            </div>
            <div>
              <div class="font-medium text-stone-900">{{ seed.name }}</div>
              <div class="text-sm text-stone-500">เวลาปลูก: <span class="text-stone-700">{{ seed.growthTime }}s</span></div>
              <div class="text-sm font-medium text-yellow-600 mt-1">{{ seed.buyPrice }}g / เมล็ด</div>
            </div>
          </div>
          
          <button 
            @click="buySeed(seed.id)"
            :disabled="state.gold < seed.buyPrice"
            class="px-4 py-2 text-sm font-medium flex items-center gap-1 rounded-lg transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            :class="state.gold >= seed.buyPrice ? 'bg-yellow-500 hover:bg-yellow-400 text-white shadow-sm' : 'bg-stone-100 text-stone-500'"
          >
            ซื้อ
          </button>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { SEEDS } from '../data/seeds'
import { useGameStore } from '../composables/useGameStore'
import { SparklesIcon, BoltIcon, FireIcon, SunIcon, GlobeAltIcon, ArchiveBoxIcon, CurrencyDollarIcon } from '@heroicons/vue/24/outline'

const iconMap = {
  SparklesIcon, BoltIcon, FireIcon, SunIcon, GlobeAltIcon
}

const { state, sellOne, sellAll, buySeed } = useGameStore()
const activeTab = ref('sell')

// คำนวณรายการเมล็ดพันธุ์ที่จะแสดงในตลาด (ไม่รวมเมล็ดที่ซ่อนอยู่)
const marketSeeds = SEEDS.filter(seed => !seed.hidden)

const hasProduce = computed(() => {
  return Object.values(state.inventory).some(count => count > 0)
})
</script>