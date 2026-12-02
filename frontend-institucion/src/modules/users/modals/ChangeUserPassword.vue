<script setup lang="ts">
  import Button from '@/common/ui/components/Button.vue'
  import ModalBasic from '@/common/ui/components/ModalBasic.vue'
  import { FormBuilder, Validators } from '@/common/ire-forms'
  import { toastError, toastSuccess } from '@/common/ui/services/toast.service'
  import { ref, watch } from 'vue'
  import domain from '../domain'

  const props = defineProps<{
    userId?: number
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
      password1: {
        controlType: 'passwordInput',
        label: 'Contraseña',
        validators: [Validators.minLenght(8), Validators.maxLenght(16)],
      },
      password2: {
        controlType: 'passwordInput',
        label: 'Repita contraseña',
        validators: [Validators.minLenght(8), Validators.maxLenght(16)],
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

    if (form.fields.password1.value !== form.fields.password2.value) {
      form.fields.password2.clean()
      form.fields.password2.focus()
      toastError('Las contraseñas no coinciden')
      return
    }

    loading.value = true
    if (props.userId) {
      domain
        .updateUserPassword(props.userId, form.fields.password1.value)
        .then(() => {
          toastSuccess('Hecho')
          close(true)
        })
        .catch((error) => {
          toastError(error.message)
          loading.value = false
        })
    } else {
      domain
        .updateLoginPassword(form.fields.password1.value)
        .then(() => {
          toastSuccess('Hecho')
          close(true)
        })
        .catch((error) => {
          toastError(error.message)
          loading.value = false
        })
    }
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
    title="Actualizar contraseña"
    :size="1"
    :loading="loading"
    :persistent="persistent"
    @close-modal="close"
  >
    <div class="mx-4 mb-2">
      <ire-form :controller="form"></ire-form>
      <div class="mt-4 flex justify-end gap-2">
        <Button
          text
          @click="close"
        >
          Cancelar
        </Button>
        <Button @click="save"> Cambiar </Button>
      </div>
    </div>
  </ModalBasic>
</template>
