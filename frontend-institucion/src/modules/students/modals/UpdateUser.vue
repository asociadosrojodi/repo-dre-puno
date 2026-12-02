<script setup lang="ts">
  import Button from '@/common/ui/components/Button.vue'
  import ModalBasic from '@/common/ui/components/ModalBasic.vue'
  import { FormBuilder, Validators } from '@/common/ire-forms'
  import { toastError, toastSuccess } from '@/common/ui/services/toast.service'
  import { ref, watch } from 'vue'
  import domain from '../domain'
  import careerDomain from '../../book/domain'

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
      dni: {
        controlType: 'textInput',
        label: 'DNI',
        validators: [Validators.dni],
      },
      name: {
        controlType: 'textInput',
        label: 'Nombres',
      },
      lastname: {
        controlType: 'textInput',
        label: 'Apellidos',
      },
      career: {
        controlType: 'select',
        options: [],
        label: 'Carrera',
      },
      email: {
        controlType: 'textInput',
        label: 'Email',
      },
    },
  })

  watch(
    () => props.show,
    (show) => {
      if (show) {
        initForm()
      } else {
        clearForm()
      }
    }
  )

  const initForm = () => {
    loading.value = true
    domain
      .getUser(props.user.id)
      .then((response) => {
        const data: any = response.data
        form.fields.dni.value = data.dni
        form.fields.name.value = data.name
        form.fields.lastname.value = data.lastName
        form.fields.email.value = data.email
        form.fields.career.updateOptions({
          options: data.careers,
          index: data.index,
        })
      })
      .catch((error) => {
        toastError(error.message)
        emit('close')
      })
      .finally(() => {
        loading.value = false
      })
  }

  const clearForm = () => {
    form.reset()
    loading.value = false
  }

  const create = () => {
    if (!form.isValid) {
      form.markAsTouched()
      return
    }

    loading.value = true
    domain
      .updateUser(props.user.id, {
        dni: form.fields.dni.value,
        name: form.fields.name.value,
        lastName: form.fields.lastname.value,
        careerId: form.fields.career.value,
        email: form.fields.email.value,
      })
      .then(() => {
        toastSuccess('Estudiante actualizado')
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
    title="Actualizar"
    :size="1"
    :loading="loading"
    :persistent="persistent"
    @close-modal="close(false)"
  >
    <div class="mx-4 mb-2">
      <ire-form :controller="form"></ire-form>
      <div class="mt-8 mb-2 flex justify-end gap-2">
        <Button
          text
          @click="close(false)"
        >
          Cancelar
        </Button>
        <Button @click="create"> Actualizar </Button>
      </div>
    </div>
  </ModalBasic>
</template>
