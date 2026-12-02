<script setup lang="ts">
  import { ref, useSlots } from 'vue'

  const slots = useSlots()

  const hoverFlag = ref(false)

  const emit = defineEmits<{
    (e: 'drop', files: File[]): void
  }>()

  /// Methods
  const setHoverFlag = (value: boolean) => {
    hoverFlag.value = value
  }

  /// Drag events
  const handleDragOver = (event: DragEvent) => {
    event.preventDefault()
    hoverFlag.value = true
  }

  const handleDrop = (event: DragEvent) => {
    event.preventDefault()
    hoverFlag.value = false

    const items = event.dataTransfer?.items
    if (items !== undefined) {
      const files: File[] = []
      for (let i = 0; i < items.length; i++) {
        const file = items[i].getAsFile()
        if (file !== null) {
          files.push(file)
        }
      }
      if (files.length > 0) {
        emit('drop', files)
      }
    }
  }
</script>

<template>
  <div
    class="aspect-square w-full cursor-pointer"
    @mouseover="setHoverFlag(true)"
    @mouseleave="setHoverFlag(false)"
    @dragover="handleDragOver($event)"
    @dragleave="setHoverFlag(false)"
    @drop="handleDrop($event)"
  >
    <slot
      name="default"
      :hoverFlag="hoverFlag"
    ></slot>
  </div>
</template>
