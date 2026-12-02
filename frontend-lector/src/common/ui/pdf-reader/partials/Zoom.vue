<script setup lang="ts">
  const emit = defineEmits<{
    (e: 'zoomIn'): void
    (e: 'zoomOut'): void
  }>()
</script>
<template>
  <div class="absolute bottom-[var(--bar-h)] right-0">
    <div
      class="m-8 flex rounded-full bg-white opacity-50 shadow-lg shadow-[rgba(0,0,0,.35)] transition-all hover:opacity-100"
    >
      <i
        class="bi bi-zoom-in icon-button"
        @click="emit('zoomIn')"
      ></i>
      <i
        class="bi bi-zoom-out icon-button"
        @click="emit('zoomOut')"
      ></i>
    </div>
  </div>
</template>
