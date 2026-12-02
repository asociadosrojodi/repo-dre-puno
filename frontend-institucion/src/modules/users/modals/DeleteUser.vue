<script setup lang="ts">
  import Button from '@/common/ui/components/Button.vue'
  import ModalBasic from '@/common/ui/components/ModalBasic.vue'
  import { FormBuilder } from '@/common/ire-forms'
  import { toastError, toastSuccess } from '@/common/ui/services/toast.service'
  import { ref, watch } from 'vue'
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

  const form = FormBuilder.build2({
    fields: {
      password: {
        controlType: 'passwordInput',
        label: 'Ingrese su contraseña para confirmar',
      },
    },
  })

  watch(
    () => props.show,
    (show) => {
      if (!show) {
        clearForm()
      }
    }
  )

  const clearForm = () => {
    form.clean()
    loading.value = false
  }

  const save = () => {
    if (!form.isValid) {
      form.markAsTouched()
      return
    }

    loading.value = true
    domain
      .deleteUser(props.user.id, form.fields.password.value)
      .then(() => {
        toastSuccess('Hecho')
        close(true)
      })
      .catch((error) => {
        toastError(error.message)
        loading.value = false
      })
  }

  const close = (updateFlag?: boolean) => {
    emit('close')
    if (updateFlag) {
      emit('update')
    }
  }
</script>

<template>
  <ModalBasic
    :open="show"
    title="Eliminar usuario"
    :size="1"
    :loading="loading"
    :persistent="persistent"
    @close-modal="close"
  >
    <div class="mx-4 mb-2">
      <div class="mb-4 text-lg text-red-500">
        ¡Esta acción es irreversible! Proceda con precaución
      </div>
      <ire-form :controller="form"></ire-form>
      <div class="mt-4 flex justify-end gap-2">
        <Button
          text
          @click="close"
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
