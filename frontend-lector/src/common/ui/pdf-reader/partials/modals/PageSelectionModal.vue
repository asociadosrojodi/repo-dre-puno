<script setup lang="ts">
  import Modal from '../../components/Modal.vue'
  import { computed, watch, ref, toRaw, onMounted } from 'vue'

  const props = defineProps<{
    show: boolean
    pageNum: number
    totalPages: number
  }>()

  const localPageNum = ref(0)

  const emit = defineEmits<{
    (e: 'close'): void
    (e: 'select', event: { pageNumber: number }): void
  }>()

  watch(
    () => props.show,
    (show) => {
      if (show) {
        localPageNum.value = props.pageNum
      }
    }
  )

  const onInput = (event: Event) => {
    localPageNum.value = +(<HTMLInputElement>event.target).value
  }

  const onAccept = () => {
    emit('select', { pageNumber: localPageNum.value })
    emit('close')
  }
</script>
<template>
  <Modal
    :open="show"
    @close="emit('close')"
  >
    <template #title> Seleccionar página </template>

    <div class="flex flex-col">
      <input
        class="pdf-reader-input text-center"
        type="number"
        :value="localPageNum"
        :min="1"
        :max="totalPages"
        @input="onInput($event)"
      />
      <div class="mt-4 flex justify-end">
        <button
          class="regular-button"
          @click="onAccept"
        >
          Aceptar
        </button>
      </div>
    </div>
  </Modal>
</template>
