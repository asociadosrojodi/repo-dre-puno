<template>
  <div class="w-[90vw] h-[calc(100vh-17rem)]  flex items-center justify-center">
    <div
      class="w-full h-full max-w-2xl mx-auto shadow-none transition-all duration-1000 ease-in-out"
      :class="{ 'opacity-100 scale-100': isVisible, 'opacity-0 scale-95': !isVisible }"
    >
      <div class="pt-2">
        <h2 class="text-center text-2xl font-semibold text-gray-800">
          {{ props.title }}
        </h2>
      </div>
      <div class="flex flex-col items-center justify-center h-[calc(100%-4rem)] space-y-6 pt-2">
        <svg
          class="w-1/2 h-1/2 text-gray-400 animate-float"
          viewBox="0 0 200 200"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect x="20" y="160" width="160" height="20" fill="currentColor" />
          <rect x="30" y="150" width="140" height="10" fill="currentColor" />
          <path
            d="M60 50V150H140V50C140 44.4772 135.523 40 130 40H70C64.4772 40 60 44.4772 60 50Z"
            fill="currentColor"
          />
          <path
            d="M70 60H130M70 80H130M70 100H130"
            stroke="#fff"
            stroke-width="4"
            stroke-linecap="round"
          />
          <path
            d="M90 20L60 50M110 20L140 50"
            stroke="currentColor"
            stroke-width="4"
            stroke-linecap="round"
          />
        </svg>
        <p class="text-center text-[0.7rem] text-gray-600 max-w-md px-4">
          {{ props.note }}
        </p>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted } from 'vue'

const isVisible = ref(false)

const props = defineProps<{
  title: string
  note:string
}>()

onMounted(() => {
  isVisible.value = true
})
</script>

<style scoped>
@keyframes float {
  0% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-10px);
  }
  100% {
    transform: translateY(0px);
  }
}

.animate-float {
  animation: float 3s ease-in-out infinite;
}
</style>
