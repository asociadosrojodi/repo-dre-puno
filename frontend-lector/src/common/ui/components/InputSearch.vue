<template>
  <div class="relative">
    <input
      id="form-search"
      class="form-input w-full pl-9"
      type="Participantes"
      :placeholder="placeholder ?? 'Buscar...'"
      v-model="input"
    />
    <button
      class="group absolute inset-0 right-auto"
      aria-label="Participantes"
    >
      <div
        class="flex aspect-square h-full items-center justify-center text-slate-500"
      >
        <i class="bi bi-search"></i>
      </div>
    </button>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'

  const props = defineProps({
    debounced: {
      type: Number,
      default: 400,
    },
    input: {
      type: String,
      required: true,
    },
    placeholder: {
      type: String,
      default: 'Buscar',
    },
  })

  const emit = defineEmits(['change'])

  let timeout: NodeJS.Timeout | null = null

  const input = computed({
    get() {
      return props.input
    },
    set(val) {
      if (timeout) clearTimeout(timeout)
      timeout = setTimeout(() => {
        emit('change', val)
      }, props.debounced)
    },
  })
</script>
