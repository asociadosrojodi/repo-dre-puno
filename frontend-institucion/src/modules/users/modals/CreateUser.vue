<template>
  <ModalBasic
    :open="show"
    title="Crear"
    :size="1"
    :loading="loading"
    :persistent="persistent"
    @close-modal="close"
  >
    <div class="mx-4 mb-2">
      <ire-form :controller="form"></ire-form>
      <div class="mt-8 mb-2 flex justify-end gap-2">
        <Button
          text
          @click="close"
        >
          Cancelar
        </Button>
        <Button @click="create"> Crear </Button>
      </div>
    </div>
  </ModalBasic>
</template>

<script setup lang="ts">
  import Button from '@/common/ui/components/Button.vue'
  import ModalBasic from '@/common/ui/components/ModalBasic.vue'
  import { FormBuilder, Validators } from '@/common/ire-forms'
  import { toastError, toastSuccess } from '@/common/ui/services/toast.service'
  import { ref, watch } from 'vue'
  import domain from '../domain'
import { Validator } from '../../../common/ire-forms/validators/validators';

  const props = defineProps<{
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
      password : {
        controlType: 'passwordInput',
        label: 'Password',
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
      .getAllUserRoles()
      .then(({ data }) => {
        form.fields.rolesId.updateOptions(
          data.map((role) => ({
            value: role.id,
            textValue: role.name,
          }))
        )
        loading.value = false
      })
      .catch((error) => {
        toastError(error)
        emit('close')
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
    const rolesField = form.fields.rolesId
    const rolesId = rolesField.options
      .map((option, i) => ({
        option,
        selected: rolesField.value[i],
      }))
      .filter(({ selected }) => selected)
      .map(({ option }) => option.value)
    domain
      .createUser({
        email: form.fields.email.value,
        name: form.fields.name.value,
        password: form.fields.password.value,
        rolesId,
      })
      .then(() => {
        toastSuccess('Usuario creado')
        close(true)
      })
      .catch((error) => {
        toastError(error)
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
