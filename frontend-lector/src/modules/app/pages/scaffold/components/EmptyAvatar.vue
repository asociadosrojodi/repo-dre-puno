<script setup lang="ts">
  import store from '@/common/store'
  import { User } from '@/common/store/models'
  import SimpleAvatar from '@/common/ui/components/SimpleAvatar.vue'
  import { computed, watch, onMounted, onUnmounted, ref } from 'vue'

  const name = computed(() => {
    const user = store.getters['getUser'] as User | null
    if (user === null) {
      return '-'
    }
    return user.name
    // const words = user.name.split(' ')
    // if (words.length === 0) {
    //   return '-'
    // } else if (words.length > 1) {
    //   return words
    //     .slice(0, 2)
    //     .map((word) => word[0].toUpperCase())
    //     .join()
    // } else {
    //   return words[0][0].toUpperCase()
    // }
  })

  // const el = ref<HTMLElement | null>(null)
  // const fontSize = ref(0)

  // const setSize = () => {
  //   if (el.value !== null) {
  //     fontSize.value = el.value.clientHeight / 2
  //   }
  // }

  // onMounted(async () => {
  //   window.addEventListener('resize', setSize)
  //   // await nextTick()
  //   setSize()
  // })

  // onUnmounted(() => {
  //   window.removeEventListener('resize', setSize)
  // })
</script>
<template>
  <!-- <div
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
  </div> -->
  <SimpleAvatar :name="name"></SimpleAvatar>
</template>
