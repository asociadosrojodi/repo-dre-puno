<script setup lang="ts">
  import Button from '@/common/ui/components/Button.vue'
  import ModalBasic from '@/common/ui/components/ModalBasic.vue'
  import { toastError, toastSuccess } from '@/common/ui/services/toast.service'
  import { ref } from 'vue'
  import domain from '../domain'

  const props = defineProps<{
    user: any
    show: boolean
    persistent: boolean
  }>()

  const loading = ref(false)

  const emit = defineEmits<{
    (e: 'close'): void
    (e: 'update'): void
  }>()

  const save = () => {
    loading.value = true
    domain
      .deleteStudents([props.user.id])
      .then(() => {
        toastSuccess('Estudiante eliminado correctamente.')
        close(true)
      })
      .catch((error) => {
        toastError(error.message)
      }).finally(() => {
        loading.value = false
      })
  }

  const close = (updateFlag?: boolean) => {
    if (updateFlag) {
      emit('update')
    }
    emit('close')
  }
</script>

<template>
  <ModalBasic
    :open="show"
    title="Eliminar estudiante"
    :size="1"
    :loading="loading"
    :persistent="persistent"
    @close-modal="close(false)"
  >
    <div class="mx-4 mb-2">
      <div class="mb-4 text-lg text-red-500">
        ¡Esta acción es irreversible! Proceda con precaución
      </div>
      <div class="mt-4 flex justify-end gap-2">
        <Button
          text
          @click="close(false)"
        >
          Cancelar
        </Button>
        <Button
          class="bg-red-500"
          @click="save"
        >
          Eliminar
        </Button>
      </div>
    </div>
  </ModalBasic>
</template>
