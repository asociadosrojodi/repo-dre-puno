<script setup lang="ts">
  import Button from '@/common/ui/components/Button.vue'
  import ModalBasic from '@/common/ui/components/ModalBasic.vue'
  import { FormBuilder, Validators } from '@/common/ire-forms'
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
      name: {
        controlType: 'textInput',
        label: 'Nombres y apellidos',
      },
      email: {
        controlType: 'textInput',
        label: 'Email',
        validators: [Validators.email],
      },
      rolesId: {
        controlType: 'multipleSelect',
        label: 'Roles',
        options: [],
        validators: [
          {
            validationFn: (value) => value.some((item) => item),
            message: 'Se requiere al menos 1 rol',
          },
        ],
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
      .getUserRolesConfig(props.user.id)
      .then(({ data }) => {
        form.fields.name.value = props.user.name
        form.fields.email.value = props.user.email
        form.fields.rolesId.updateOptions(
          data.map((role) => ({
            value: role.id,
            textValue: role.name,
            selected: role.isAssigned,
          }))
        )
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
    form.clean()
    loading.value = false
  }

  const save = () => {
    if (!form.isValid) {
      form.markAsTouched()
      return
    }

    loading.value = true
    const rolesField = form.fields.rolesId
    const rolesId = rolesField.options
      .map((option, i) => ({
        option,
        selected: rolesField.value[i],
      }))
      .filter(({ selected }) => selected)
      .map(({ option }) => option.value)
    domain
      .updateUser(props.user.id, {
        email: form.fields.email.value,
        name: form.fields.name.value,
        rolesId,
      })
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
    title="Editar"
    :size="2"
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
        <Button @click="save"> Actualizar </Button>
      </div>
    </div>
  </ModalBasic>
</template>
