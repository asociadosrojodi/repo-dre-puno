<script setup lang="ts">
  const emit = defineEmits<{
    (e: 'remove'): void
  }>()
</script>

<template>
  <div class="mt-2 flex text-sm">
    <div class="flex-grow">
      <slot></slot>
    </div>
    <div class="h-8 w-8">
      <button
        class="icon-button"
        @click="emit('remove')"
      >
        <i class="bi bi-trash"></i>
      </button>
    </div>
  </div>
</template>
