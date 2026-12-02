<script setup lang="ts">
  import Spinner from './Spinner.vue'

  defineProps<{
    loading: boolean
  }>()
</script>
<template>
  <div class="relative">
    <slot></slot>
    <div
      class="absolute inset-0 flex items-center justify-center bg-white"
      :class="[loading ? 'fade-in' : 'fade-out']"
    >
      <Spinner></Spinner>
    </div>
  </div>
</template>
