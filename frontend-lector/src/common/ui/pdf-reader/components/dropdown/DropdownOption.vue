<script setup lang="ts">
  import { useSlots } from 'vue'

  const slots = useSlots()
</script>

<template>
  <div
    class="flex cursor-pointer items-center py-1 px-3 text-sm font-medium text-slate-600 hover:text-slate-800"
  >
    <div
      v-if="slots['icon']"
      class="mt-[0.05em] mr-2"
    >
      <slot name="icon"></slot>
    </div>
    <slot></slot>

    <!-- <template v-if="icon">
      <i
        class="mt-[0.05em]"
        :class="'bi bi-' + icon"
      ></i>
      <div class="ml-2">{{ description }}</div>
    </template>
    <template v-else>
      <div>{{ description }}</div>
    </template> -->
  </div>
</template>
