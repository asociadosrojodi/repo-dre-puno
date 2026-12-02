<script setup lang="ts">
  defineProps({
    border: {
      type: Boolean,
      default: true,
    },
  })
</script>

<template>
  <div class="mx-auto w-full p-8">
    <div class="mb-4 flex flex-auto items-center justify-between">
      <!-- Title -->
      <div class="flex flex-auto">
        <h1 class="text-2xl font-bold text-slate-800 md:text-3xl">
          <slot name="title"></slot>
        </h1>
      </div>
      <!-- Actions -->
      <div class="flex flex-shrink-0">
        <slot name="actions"></slot>
      </div>
    </div>

    <div :class="border && 'border-t border-slate-200'">
      <div>
        <!-- Description -->
        <div class="text-sm">
          <slot name="description"></slot>
        </div>
        <!-- Content -->
        <slot></slot>
      </div>
    </div>
  </div>
</template>
