<script setup lang="ts">
  import { useSlots } from 'vue'

  defineProps<{
    noPadding?: boolean
  }>()

  const slots = useSlots()
</script>
<template>
  <div
    class="flex"
    :class="{ 'py-2': !noPadding }"
  >
    <div
      class="mr-2"
      v-if="slots['icon']"
    >
      <slot name="icon"></slot>
    </div>
    <div class="flex flex-grow flex-col">
      <div class="flex">
        <div class="flex-grow">
          <slot name="title"></slot>
        </div>
        <div
          v-if="slots['actions']"
          class="ml-2"
        >
          <slot name="actions"></slot>
        </div>
      </div>
      <div>
        <slot name="description"></slot>
        <div v-if="slots['default']">
          <slot></slot>
        </div>
      </div>
    </div>
  </div>
</template>
