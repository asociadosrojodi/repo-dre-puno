<script setup lang="ts">
  //   import store from '@/common/store'
  //   import { User } from '@/common/store/models'
  import { computed, onMounted, onUnmounted, ref } from 'vue'

  const props = defineProps<{
    name: String
    font_size?: number
  }>()

  ;('Claro, nuevo user')

  const nameInitials = computed(() => {
    const words = props.name.split(' ')
    if (words.length === 0) {
      return '-'
    } else if (words.length === 1) {
      return words[0][0].toUpperCase()
    } else {
      return words
        .slice(0, 2)
        .map((word) => word[0].toUpperCase())
        .join('')
    }
  })

  const el = ref<HTMLElement | null>(null)
  const fontSize = ref(0)

  const setSize = () => {
    if (el.value !== null) {
      fontSize.value = props.font_size ?? el.value.clientHeight / 2
    }
  }

  onMounted(async () => {
    window.addEventListener('resize', setSize)
    // await nextTick()
    setSize()
  })

  onUnmounted(() => {
    window.removeEventListener('resize', setSize)
  })
</script>
<template>
  <div
    ref="el"
    class="flex aspect-square items-center justify-center rounded-full bg-red-500 font-medium text-white"
  >
    <div
      class="leading-none"
      :style="{
        fontSize: `${fontSize}px`,
      }"
    >
      {{ nameInitials }}
    </div>
  </div>
</template>
