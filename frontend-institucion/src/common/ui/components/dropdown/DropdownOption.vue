<script setup lang="ts">
  defineProps<{
    icon?: string
    description: string
  }>()
</script>

<template>
  <div
    class="flex cursor-pointer py-1 px-3 text-sm font-medium text-slate-600 hover:text-slate-800"
  >
    <template v-if="icon">
      <i
        class="mt-[0.05em]"
        :class="'bi bi-' + icon"
      ></i>
      <div class="ml-2">{{ description }}</div>
    </template>
    <template v-else>
      <div>{{ description }}</div>
      <slot name="custom"></slot>
    </template>
  </div>
</template>
