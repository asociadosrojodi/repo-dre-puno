<script setup lang="ts">
  import { computed, ref } from 'vue'

  const props = defineProps<{
    label?: string
    required?: boolean
    items: string[]
    validators?: RegExp[]
  }>()

  const el = ref<HTMLInputElement>()

  const emit = defineEmits<{
    (e: 'change', value: string[]): void
  }>()

  const items = computed({
    get() {
      return props.items
    },
    set(value) {
      emit('change', value)
    },
  })

  const inputValue = ref('')
  const isEmpty = computed(() => inputValue.value.length === 0)
  const passedValidations = computed(() => {
    if (!(props.validators && props.validators.length > 0)) {
      return true
    }
    return props.validators.every((r) => r.test(inputValue.value))
  })

  const push = () => {
    if (!isEmpty.value && passedValidations.value) {
      items.value = [...items.value, inputValue.value]
      inputValue.value = ''
    }
  }

  const remove = (index: number) => {
    items.value.splice(index, 1)
  }

  const handleKeypress = ({ key }: KeyboardEvent) => {
    if (key === 'Enter') {
      push()
    }
  }
</script>
<template>
  <div>
    <div
      v-if="label"
      class="mb-1 text-[0.92rem] font-medium text-slate-600"
      @click="el?.focus()"
    >
      {{ label }}
      <span class="text-red-500">*</span>
    </div>
    <div>
      <div
        class="flex h-fit w-full flex-wrap rounded-md border border-zinc-200 py-1 px-2 shadow-sm"
      >
        <div
          v-for="(item, index) in items"
          :key="index"
          class="mx-[0.1rem] my-[0.1rem] flex select-none flex-row rounded-full bg-indigo-600 py-2 px-2 font-medium text-white"
        >
          <div>{{ item }}</div>
          <div
            @click="remove(index)"
            class="my-auto ml-1 cursor-pointer text-xl leading-none"
          >
            <i class="bi bi-x-circle"></i>
          </div>
        </div>
        <input
          ref="el"
          class="input my-auto h-10 flex-1"
          type="text"
          placeholder="Escriba el correo y presione ENTER"
          v-model="inputValue"
          @keypress="handleKeypress($event)"
        />
      </div>
      <div
        class="mt-[0.25rem] text-xs text-rose-500"
        v-if="!isEmpty && !passedValidations"
      >
        Ingrese un valor válido
      </div>
    </div>
  </div>
</template>
<style>
  .input {
    border-color: transparent;
  }
  .input:focus {
    border: none;
    box-shadow: none;
  }
</style>
