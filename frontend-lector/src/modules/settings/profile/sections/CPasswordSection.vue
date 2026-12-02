<script setup lang="ts">
  import { FormBuilder, Layouts, Validators } from '@/common/ire-forms'
  import Button from '@/common/ui/components/Button.vue'
  import { onMounted, ref, watch } from 'vue'
  import repository from '../../repository'
  import { UserInfoResponse } from '../../models'
  import { toastError, toastSuccess } from '@/common/ui/services/toast.service'

  const props = defineProps<{
    data?: UserInfoResponse
  }>()

  // Refs
  const loadingUpdate = ref(false)
  const newPassword = ref<string>()

  const emit = defineEmits<{
    (e: 'update', data: UserInfoResponse): void
  }>()

  const form = FormBuilder.build({
    fields: {
      oldPass: FormBuilder.passwordInput({
        label: 'Contraseña antigua',
        validators: [Validators.minLenght(4)],
      }),
      newPass: FormBuilder.passwordInput({
        label: 'Nueva contraseña',
        onValueChange: (e) => {
          newPassword.value = e
        },
        validators: [Validators.minLenght(4)],
      }),
      repeatPass: FormBuilder.passwordInput({
        label: 'Repita la nueva contraseña',
        validators: [
          {
            validationFn: (value) => {
              // console.log(newPassword.value == value)
              return newPassword.value == value
            },
            message: 'Las contraseñas no coinciden',
          },
          Validators.minLenght(4),
        ],
      }),
    },
  })

  // Requests
  const updatePassword = () => {
    loadingUpdate.value = true
    repository
      .updatePassword(form.value['oldPass'], form.value['newPass'])
      .then((result) => {
        toastSuccess(result.message)
      })
      .catch((error) => {
        toastError(error)
      })
      .finally(() => {
        loadingUpdate.value = false
      })
  }

  // Methods
  const handleSubmit = () => {
    if (!form.isValid) {
      form.markAsTouched()
      return
    }
    updatePassword()
  }

  const validatePasswords = () => {
    if (form.value['repeatPass'] == form.value['newPass']) {
    }
  }

  // const updateForm = (data: UserInfoResponse) => {
  //   form.patchValue({
  //     name: data.name,
  //     email: data.email,
  //     lastname: data.lastname,
  //   })
  // }

  // Hooks
  onMounted(() => {
    if (props.data) {
      // updateForm(props.data)
    }
  })

  // Change
  watch(
    () => props.data,
    (data) => {
      if (data) {
        // updateForm(data)
      }
    }
  )
</script>

<template>
  <div>
    <ire-form :controller="form"></ire-form>
    <div class="mt-4 flex justify-end">
      <!-- <Button
        :loading="loadingUpdate"
        @click="handleSubmit()"
      >
        Actualizar
      </Button> -->
      <Button
        :loading="loadingUpdate"
        @click="handleSubmit()"
      >
        Actualizar
      </Button>
    </div>
  </div>
</template>
