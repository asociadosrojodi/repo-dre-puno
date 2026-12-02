<script setup lang="ts">
  const emit = defineEmits<{
    (e: 'close'): void
  }>()
</script>
<template>
  <div class="flex items-center border-b border-slate-200">
    <div class="mx-4 my-2 flex h-full flex-grow items-center">
      <slot></slot>
    </div>
    <button
      class="icon-button mx-4 my-2"
      @click="emit('close')"
    >
      <i class="bi bi-x-lg"></i>
    </button>
  </div>
</template>
