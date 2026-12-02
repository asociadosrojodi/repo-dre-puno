<script setup lang="ts">
  import { ref, watch, onMounted } from 'vue'
  import Modal from '../../components/Modal.vue'
  import { PdfReaderBookmark } from '../../models'

  const props = defineProps<{
    isPortrait: boolean
    open: boolean
    pageNum: number
    totalPages: number
    bookmarks: PdfReaderBookmark[] | null
  }>()

  const localPageNum = ref(props.pageNum)
  const localOpen = ref(props.open)
  const action = ref<'Agregar' | 'Quitar'>('Agregar')

  const emit = defineEmits<{
    (e: 'add', args: { pageNum: number }): void
    (e: 'remove', args: { bookmarkId: number }): void
    (e: 'close'): void
  }>()

  // Watch
  watch(
    () => props.open,
    (open) => {
      if (!open) {
        localOpen.value = false
        return
      }
      if (props.isPortrait) {
        emit('add', { pageNum: props.pageNum })
        return
      }
      localOpen.value = true
      localPageNum.value = props.pageNum
      updateCrudAction()
    }
  )

  watch(
    () => props.bookmarks,
    () => {
      updateCrudAction()
    }
  )

  onMounted(() => {
    updateCrudAction()
  })

  let bookmarkId: number | undefined = undefined

  const updateCrudAction = () => {
    bookmarkId = props.bookmarks?.find(
      (b) => b.pageNum === localPageNum.value
    )?.id
    action.value = bookmarkId === undefined ? 'Agregar' : 'Quitar'
  }

  const onInput = (e: Event) => {
    localPageNum.value = Number.parseInt((<HTMLInputElement>e.target).value)
    updateCrudAction()
  }

  const onAccept = () => {
    if (action.value === 'Agregar') {
      emit('add', { pageNum: localPageNum.value })
    } else {
      emit('remove', { bookmarkId: bookmarkId! })
    }
    emit('close')
  }
</script>
<template>
  <Modal
    :open="localOpen"
    @close="emit('close')"
  >
    <template #title> Marcador </template>

    <div class="flex items-center justify-center">
      <div class="mr-2">Página</div>
      <input
        class="pdf-reader-input w-24 text-center"
        :value="localPageNum"
        @input="onInput"
        type="number"
        step="1"
        min="1"
        :max="totalPages"
      />
    </div>
    <div class="mt-6 flex justify-end gap-4">
      <button
        class="text-button"
        @click="emit('close')"
      >
        Cancelar
      </button>
      <button
        class="regular-button"
        @click="onAccept"
      >
        <div class="h-0 opacity-0">Agregar</div>
        <div class="h-0 opacity-0">Quitar</div>
        <div>{{ action }}</div>
      </button>
    </div>
  </Modal>
</template>
