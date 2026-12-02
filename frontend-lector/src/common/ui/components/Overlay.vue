<template>
  <div
    v-if="loader"
    class="absolute top-0 left-0 right-0 bottom-0 z-50 flex h-full w-full flex-col items-center justify-center overflow-hidden bg-gray-700 opacity-75 transition-all duration-1000 ease-in-out"
  >
    <div
      class="loader mb-4 h-12 w-12 rounded-full border-4 border-t-4 border-gray-200 ease-linear"
    ></div>
    <h2
      class="text-center text-xl font-semibold text-white"
      v-if="title"
    >
      {{ title }}
    </h2>
  </div>

  <slot />
</template>
<script lang="ts" setup>
  const props = defineProps({
    loader: Boolean,
    title: String,
  })
</script>

<style>
  .loader {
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
