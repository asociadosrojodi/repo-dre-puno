<script setup lang="ts">
  import { onMounted, useSlots } from 'vue'
  import DragNDrop from './DragNDrop.vue'

  const slots = useSlots()

  const emit = defineEmits<{
    (e: 'drop', files: File[]): void
  }>()

  onMounted(() => {
    console.log(
      '🚀 ~ file: DragNDropA.vue ~ line 14 ~ onMounted ~ slots',
      slots
    )
  })
</script>
<template>
  <DragNDrop
    @drop="emit('drop', $event)"
    v-slot="{ hoverFlag }"
  >
    <slot name="default"></slot>
    <div
      v-if="!slots.default"
      class="h-full w-full rounded-2xl bg-slate-300 p-9 text-sm"
    >
      <div
        class="flex h-full items-center rounded-2xl border-2 border-dashed border-current p-9 text-center"
        :class="[hoverFlag ? 'text-indigo-500' : 'text-slate-800']"
      >
        <div>
          Arrastre su
          <br />
          archivo de aquí
        </div>
      </div>
    </div>
  </DragNDrop>
</template>
