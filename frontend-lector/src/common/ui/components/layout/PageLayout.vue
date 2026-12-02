<script setup lang="ts">
  // Slots
  // - title
  // - actions
  // - description

  defineProps({
    /** Enable top border on content */
    border: {
      type: Boolean,
      default: true,
    },
    center: {
      type: Boolean,
      default: false,
    },
  })
</script>

<template>
  <div class="mx-auto w-full max-w-9xl px-4 py-8 sm:px-6 lg:px-8">
    <div
      :class="center ? 'justify-center' : 'sm:justify-between'"
      class="mb-8 sm:flex sm:items-center"
    >
      <!-- Title -->
      <div class="mb-4 sm:mb-0">
        <h1 class="text-2xl font-bold text-slate-800 md:text-3xl">
          <slot name="title"></slot>
        </h1>
      </div>

      <!-- Actions -->
      <div
        class="grid grid-flow-col justify-start gap-2 sm:auto-cols-max sm:justify-end"
      >
        <slot name="actions"></slot>
      </div>
    </div>

    <div :class="border && 'border-t border-slate-200'">
      <!-- <div class="mt-8 space-y-8"> -->
      <div class="mt-8">
        <!-- Description -->
        <div class="mb-8 text-sm">
          <slot name="description"></slot>
        </div>
        <!-- Content -->
        <slot></slot>
      </div>
    </div>
  </div>
</template>
