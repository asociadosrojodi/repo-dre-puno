<script setup lang="ts">
  import { useSlots } from 'vue'
  import Button from './Button.vue'

  const slots = useSlots()

  // defineProps({
  //   loading: { type: Boolean, default: false },
  //   errorMessage: String,
  // })
  defineProps<{
    loading?: boolean
    errorMessage?: string
  }>()

  const emit = defineEmits<{
    (e: 'try'): void
  }>()
</script>
<template>
  <div
    v-if="loading"
    class="flex h-full items-center justify-center"
  >
    <svg
      class="m-8 h-5 w-5 shrink-0 animate-spin fill-current"
      viewBox="0 0 16 16"
    >
      <path
        d="M8 16a7.928 7.928 0 01-3.428-.77l.857-1.807A6.006 6.006 0 0014 8c0-3.309-2.691-6-6-6a6.006 6.006 0 00-5.422 8.572l-1.806.859A7.929 7.929 0 010 8c0-4.411 3.589-8 8-8s8 3.589 8 8-3.589 8-8 8z"
      ></path>
    </svg>
  </div>
  <div
    v-else-if="errorMessage"
    class="m-8 flex h-full flex-col items-center justify-center"
  >
    <div class="text-gray-700">
      {{ errorMessage }}
    </div>
    <Button
      @click="emit('try')"
      class="mt-4"
    >
      <slot name="button"></slot>
      <template v-if="!slots.button"> Intentar otra vez </template>
    </Button>
  </div>
</template>
