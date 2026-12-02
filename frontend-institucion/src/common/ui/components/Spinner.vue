import { onMounted } from 'vue';
<template>
  <div class="flex">
    <div class="relative">
      <div
        class="absolute h-12 w-12 rounded-full border border-solid border-gray-200"
      ></div>

      <div
        class="absolute h-12 w-12 animate-spin rounded-full border border-solid border-blue-500 border-t-transparent"
      ></div>
    </div>
  </div>
</template>

<script lang="ts" setup>
  const props = defineProps<{
    size?: number
    color?: string
  }>()
</script>

<style>
  .spinner {
    border-top-color: #3498db;
    -webkit-animation: spinner 1.5s linear infinite;
    animation: spinner 1.5s linear infinite;
  }

  @-webkit-keyframes spinner {
    0% {
      -webkit-transform: rotate(0deg);
    }
    100% {
      -webkit-transform: rotate(360deg);
    }
  }

  @keyframes spinner {
    0% {
      transform: rotate(0deg);
    }
    100% {
      transform: rotate(360deg);
    }
  }
</style>
