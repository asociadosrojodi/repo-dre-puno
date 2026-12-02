<template>
  <div class="flex flex-row">
    <div class="my-auto">{{ title }}</div>
    <div
      :class="!add ? 'hidden' : 'flex'"
      @click="openModal()"
      class="cursor-pointer text-3xl font-bold leading-none hover:text-blue-600"
    >
      +
    </div>
  </div>
  <div
    class="flex flex-row flex-wrap rounded-lg border p-6"
    id="chipContainer"
  >
    <div
      v-for="(chip, index) in chips"
      :key="index"
      class="my-2"
    >
      <span
        id="chip"
        class="mx-1 flex w-fit flex-row rounded-lg bg-slate-300 px-4 py-1"
      >
        <p>{{ chip.label }}</p>
        <div
          class="ml-4 cursor-pointer font-bold"
          id="deleteBtn"
          @click="deleteChip(index)"
        >
          X
        </div>
      </span>
    </div>
    <div ref="root">
      <select
        class="rounded-lg"
        @change.stop="addChip($event)"
      >
        <option
          hidden
          selected
          :value="-1"
        >
          Seleccione una opcion
        </option>
        <option
          v-for="(option, index) in options"
          :key="index"
          :value="option.value"
        >
          {{ option.label }}
        </option>
      </select>
    </div>
  </div>
  <ModalBasic
    :size="2"
    :open="open"
    @close-modal="closeModal()"
  >
    <slot name="addOption"></slot>
  </ModalBasic>
</template>
<script setup lang="ts">
  import ModalBasic from '@/common/ui/components/ModalBasic.vue'
  import { watch } from 'fs'
  import { defineProps, onMounted, ref } from 'vue'

  const props = defineProps({
    add: { type: Boolean, default: false },
    title: { type: String, default: '' },
    options: { type: Array<Chip>, default: [] },
    chips: { type: Array<Chip>, default: [] },
  })

  const chips = ref<Chip[]>([])
  const open = ref<boolean>(false)
  const root = ref<HTMLElement | null>(null)
  const emit = defineEmits(['send-chips', 'set-form', 'close-modal'])

  const addChip = (event: any) => {
    var select = event.target

    var id = +select.value
    var label = select.options[select.selectedIndex].text

    if (id != -1) {
      chips.value.push({ value: id, label: label })
      // se envia el arreglo de chips
      // console.log('Aqui envio el chips')
      // console.log(chips.value)
      emit('send-chips', chips.value)
    }
  }

  const deleteChip = (index: number) => {
    chips.value.splice(index, 1)
    // se envia el arreglo de chips
    emit('send-chips', chips.value)
  }

  const closeModal = () => {
    open.value = false
    emit('close-modal', '')
  }

  const openModal = () => {
    open.value = true
    emit('set-form', '')
  }

  onMounted(() => {
    // console.log('Este es el arreglo de los chips', props.chips)
    if (props.chips.length != 0) {
      chips.value = props.chips
    }
  })

  interface Chip {
    label: string
    value: number
  }
</script>
