<template>
  <div class="flex flex-row">
    <div class="my-auto">{{ title }}</div>
    <div
      :class="!add ? 'hidden' : 'flex'"
      @click="addOption()"
      class="cursor-pointer text-3xl font-bold leading-none hover:text-blue-600"
    >
      +
    </div>
  </div>
  <div
    class="flex flex-row border p-6"
    id="chipContainer"
  >
    <div
      v-for="(chip, index) in myChips"
      :key="index"
    >
      <span
        id="chip"
        class="mx-1 flex w-fit flex-row rounded-lg bg-slate-300 px-4 py-1"
      >
        <p>{{ chip.name }}</p>
        <div
          class="ml-4 cursor-pointer font-bold"
          id="deleteBtn"
          @click="deleteChips(index)"
        >
          X
        </div>
      </span>
    </div>
    <div ref="root">
      <select
        @change.stop="addChip()"
        name="options"
        id="options"
      >
        <option :value="-1">Sleccione una opcion</option>
        <option
          v-for="(option, index) in options"
          :key="index"
          :value="option.id"
        >
          {{ option.name }}
        </option>
      </select>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { defineComponent, defineProps, onMounted, ref } from 'vue'

  const myChips = ref<Options[]>([])

  const root = ref<HTMLElement | null>(null)

  const props = defineProps({
    title: String,
    options: Array<Options>,
    add: Boolean,
    // chips: Array<Options>,
  })

  const emit = defineEmits(['send-chips', 'add-option'])

  // var myOptions = ref(props.options)

  // Add new chips from the options into the list
  const addChip = () => {
    // var inpt = document.querySelector('#options') as HTMLSelectElement

    var inpt = root.value?.querySelector('#options') as HTMLSelectElement

    var id = +inpt!.value
    var name = props.options![inpt!.selectedIndex - 1].name
    myChips.value?.push({ id, name })

    emit('send-chips', myChips.value)
    // inpt!.value = ''
  }

  const addOption = () => {
    emit('add-option', '')
  }

  const deleteChips = (index: number) => {
    myChips.value?.splice(index, 1)
    emit('send-chips', myChips)
  }

  onMounted(() => {
    console.log(root.value?.outerHTML)
  })

  interface Options {
    id?: number
    name: string
  }
</script>

<style></style>
