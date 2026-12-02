<script setup lang="ts">
  import Header from './Header.vue'
  import LoadingLayer from './LoadingLayer.vue'

  defineProps<{
    open: boolean
    loading?: boolean
  }>()

  const emit = defineEmits(['close'])
</script>
<template>
  <div
    class="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50"
    :class="[open ? 'fade-in' : 'fade-out']"
  >
    <!-- <div class="max-h-[75%] max-w-[75%] overflow-y-auto rounded-lg bg-white">
      <Header @close="emit('close')">
        <slot name="title"></slot>
      </Header>
      <div class="p-4">
        <slot></slot>
      </div>
    </div> -->
    <LoadingLayer
      class="max-h-[75%] max-w-[75%] overflow-y-auto rounded-lg bg-white"
      :loading="loading ?? false"
    >
      <Header @close="emit('close')">
        <slot name="title"></slot>
      </Header>
      <div class="p-4">
        <slot></slot>
      </div>
    </LoadingLayer>
  </div>
</template>
