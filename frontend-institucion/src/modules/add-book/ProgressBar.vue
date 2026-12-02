<template>
  <div class="w-full p-4">
    <div class="flex items-center justify-between rounded bg-gray-200">
      <div
        class="h-2 rounded bg-blue-500"
        :style="{ width: `${percentage}%` }"
      ></div>
    </div>
    <div class="mt-2 flex justify-between">
      <span class="text-sm text-gray-600">Subiendo archivo...</span>
      <span class="text-sm text-gray-600">{{ percentage }}%</span>
    </div>
  </div>
</template>

<script>
  export default {
    props: {
      percentage: {
        type: Number,
        required: true,
      },
    },
  }
</script>
