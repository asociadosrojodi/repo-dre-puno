<script setup lang="ts">
  import LoadingLayer from '../../components/LoadingLayer.vue'
  import Modal from '../../components/Modal.vue'
  import { PdfReaderQuote } from '../../models'

  const props = defineProps<{
    show: boolean
    quotes: PdfReaderQuote[] | null
  }>()

  const emit = defineEmits(['close'])
</script>
<template>
  <Modal
    :open="show"
    :loading="quotes === null"
    @close="emit('close')"
  >
    <template #title> Citas en este libro </template>
    <div
      v-if="quotes"
      v-for="item in quotes"
      class="my-2 mx-2"
    >
      <div class="text-lg font-medium">
        {{ item.format }}
      </div>
      <div>
        {{ item.quote }}
      </div>
    </div>
    <div
      v-if="quotes === null"
      class="py-8"
    ></div>
  </Modal>
</template>
