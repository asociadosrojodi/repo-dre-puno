<script setup lang="ts">
  import { computed } from '@vue/reactivity'
  import { nextTick, watch } from 'vue'
  import Header from './Header.vue'

  const props = defineProps<{
    open: boolean
    duration?: number
    noPadding?: boolean
  }>()

  const duration = computed(() => props.duration ?? 150)

  const emit = defineEmits<{
    (e: 'close'): void
    (e: 'open-end'): void
    (e: 'close-end'): void
    (e: 'scroll', event: Event): void
  }>()

  watch(
    () => props.open,
    () => {
      if (props.open) {
        setTimeout(() => emit('open-end'), duration.value)
      } else {
        setTimeout(() => emit('close-end'), duration.value)
      }
    }
  )

  const onScroll = (event: Event) => {
    console.log('🚀 ~ file: SearchPanel.vue:66 ~ onScroll ~ event', event)
  }
</script>
<template>
  <div
    class="absolute inset-0 transition-transform md:left-auto md:top-[var(--bar-h)] md:bottom-[var(--bar-h)] md:w-[20rem] md:p-4"
    :class="[open ? 'translate-x-0' : 'translate-x-full']"
    :style="{
      'transition-duration': duration.toString(),
    }"
  >
    <div class="flex h-full w-full flex-col bg-white shadow-2xl md:rounded-md">
      <Header @close="emit('close')">
        <slot name="title"></slot>
      </Header>
      <div class="relative flex-grow">
        <div
          class="absolute inset-0 overflow-auto"
          :class="{ 'p-4': !noPadding }"
          @scroll="emit('scroll', $event)"
        >
          <slot></slot>
        </div>
      </div>
    </div>
  </div>
</template>
