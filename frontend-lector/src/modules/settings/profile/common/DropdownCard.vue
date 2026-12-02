<script setup lang="ts">
  import { ref } from 'vue'

  const props = defineProps<{
    title?: string
  }>()

  const visible = ref(false)

  const content = ref<HTMLElement | null>()
  const icon = ref<HTMLElement | null>()

  const showContent = () => {
    icon.value?.classList.add('rotate-180')
    content.value?.classList.remove(
      'scale-y-0',
      'h-0',
      'opacity-0',
      'translate-y-[-50%]'
    )
  }
  const hideContent = () => {
    icon.value?.classList.remove('rotate-180')
    content.value?.classList.add(
      'scale-y-0',
      'h-0',
      'opacity-0',
      'translate-y-[-50%]'
    )
  }

  const handleContent = () => {
    if (!visible.value) {
      showContent()
    } else {
      hideContent()
    }
    visible.value = !visible.value
  }
</script>
<template>
  <div
    @click="handleContent()"
    class="flex cursor-pointer flex-row transition-all duration-700"
  >
    <div class="flex-1 font-inter text-base font-semibold text-gray-600">
      {{ title }}
    </div>
    <i
      ref="icon"
      class="bi bi-chevron-down"
    ></i>
  </div>
  <div class="mt-2 mb-4 flex w-full items-start border-b-2"></div>
  <div
    ref="content"
    class="content mx-4 h-0 translate-y-[-50%] scale-y-0 opacity-0 transition-all duration-700"
  >
    <slot name="content"></slot>
  </div>
</template>
