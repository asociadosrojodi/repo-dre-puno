<script setup lang="ts">
  defineProps<{
    value: boolean
    disabled?: boolean
    switchId?: string
  }>()

  const emit = defineEmits(['toggle'])

  const handleInput = (e: Event) => {
    e.stopPropagation()
    e.preventDefault()
    emit('toggle')
  }
</script>

<template>
  <div
    class="form-switch transition-opacity duration-300"
    :class="{
      'pointer-events-none opacity-50': disabled,
    }"
  >
    <input
      :id="switchId ? `switch${switchId}` : 'switch'"
      type="checkbox"
      class="sr-only"
      :checked="value"
      @input="handleInput($event)"
    />
    <label
      class="bg-slate-400"
      :for="switchId ? `switch${switchId}` : 'switch'"
    >
      <span
        class="bg-white shadow-sm"
        aria-hidden="true"
      ></span>
      <span class="sr-only">Switch label</span>
    </label>
  </div>
</template>
