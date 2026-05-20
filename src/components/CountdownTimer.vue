<template>
  <div class="text-sm font-medium tracking-tight" :class="remaining <= 0 ? 'text-green-800' : 'text-stone-700'">
    {{ formatted }}
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  plantedAt: { type: Number, required: true },
  growthTime: { type: Number, required: true },
  hasWorm: { type: Boolean, default: false }
})

const now = ref(Date.now())
let intervalId = null

const remaining = computed(() => {
  const elapsed = now.value - props.plantedAt
  const r = props.growthTime * 1000 - elapsed
  return Math.max(0, Math.ceil(r / 1000))
})

const formatted = computed(() => {
  if (remaining.value <= 0) return 'พร้อมเก็บเกี่ยว!'
  if (remaining.value >= 60) {
    const m = Math.floor(remaining.value / 60)
    const s = remaining.value % 60
    return `${m}:${s.toString().padStart(2, '0')}`
  }
  return `${remaining.value}s`
})

onMounted(() => {
  intervalId = setInterval(() => {
    now.value = Date.now()
  }, 1000)
})

onUnmounted(() => {
  if (intervalId) clearInterval(intervalId)
})
</script>
