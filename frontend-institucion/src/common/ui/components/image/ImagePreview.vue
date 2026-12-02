<script setup lang="ts">
  import { computed } from '@vue/reactivity'
  import { ref, useSlots } from 'vue'
  import Spinner from '../Spinner2.vue'

  const slots = useSlots()

  const props = defineProps({
    src: String,
    loading: {
      type: Boolean,
      default: false,
    },
    static: {
      type: Boolean,
      default: false,
    },
    shapeName: String,
  })

  const hoverFlag = ref(false)
  const updateFlag = computed(() => !props.loading && hoverFlag.value)

  const emit = defineEmits<{
    (e: 'drop', file: File): void
  }>()

  /// Methods
  const setHoverFlag = (value: boolean) => {
    if (props.static) return

    hoverFlag.value = value
  }

  /// Drag events
  const handleDragOver = (event: DragEvent) => {
    if (props.static) return

    event.preventDefault()
    hoverFlag.value = true
  }

  const handleDrop = (event: DragEvent) => {
    if (props.static) return

    event.preventDefault()
    hoverFlag.value = false

    const items = event.dataTransfer?.items
    if (items !== undefined) {
      const item = items[0].getAsFile()
      if (item !== null) {
        emit('drop', item)
      }
    }
  }
</script>

<template>
  <div
    class="relative aspect-square w-full cursor-pointer"
    :style="{
      clipPath: shapeName === 'circle' ? 'circle(49%)' : undefined,
    }"
    @mouseover="setHoverFlag(true)"
    @mouseleave="setHoverFlag(false)"
    @dragover="handleDragOver($event)"
    @dragleave="setHoverFlag(false)"
    @drop="handleDrop($event)"
  >
    <img
      v-if="src !== undefined && src !== null"
      class="h-full w-full object-cover shadow-lg"
      :src="src"
      alt=""
    />
    <template v-else>
      <slot name="empty"></slot>
      <div
        v-if="!slots.empty"
        class="flex h-full w-full select-none flex-col content-center justify-center bg-slate-200"
      >
        <div
          v-if="!updateFlag"
          class="text-center opacity-50"
        >
          No image
        </div>
      </div>
    </template>
    <div class="absolute top-0 left-0 h-full w-full">
      <div
        class="flex h-full items-center justify-center bg-black bg-opacity-60 transition-all duration-200"
        :class="loading ? 'opacity-1' : 'opacity-0'"
      >
        <Spinner class="text-2xl text-white"></Spinner>
      </div>
    </div>
    <div class="absolute top-0 left-0 h-full w-full">
      <div
        class="flex h-full items-center justify-center bg-black bg-opacity-60 transition-all duration-200"
        :class="updateFlag ? 'opacity-1' : 'opacity-0'"
      >
        <div class="select-none font-medium text-white">Arrastrar y soltar</div>
      </div>
    </div>
  </div>
</template>
