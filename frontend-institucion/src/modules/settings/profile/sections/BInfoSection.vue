<script setup lang="ts">
  import { FormBuilder, Validators } from '@/common/ire-forms'
  import Button from '@/common/ui/components/Button.vue'
  import { onMounted, ref, watch } from 'vue'
  import repository from '../../repository'
  import { UserInfoResponse } from '../../models'
  import { toastError, toastSuccess } from '@/common/ui/services/toast.service'
  import ChangeUserPassword from '../../../users/modals/ChangeUserPassword.vue'

  const props = defineProps<{
    data?: UserInfoResponse
  }>()

  const loadingUpdate = ref(false)
  const openPasswordUpdateModal = ref(false)

  const emit = defineEmits<{
    (e: 'update', data: UserInfoResponse): void
  }>()

  const form = FormBuilder.build({
    fields: {
      name: FormBuilder.textInput({
        label: 'Nombre completo',
        validators: [Validators.minLenght(4),Validators.maxLenght(50)
        ],
      }),
      email: FormBuilder.textInput({
        label: 'Correo',
        validators: [Validators.email],
      }),
      phone: FormBuilder.textInput({
        label: 'Celular',
        validators: [Validators.phone,Validators.peruPhone],
      }),
    },
  })

  const updateUserInfo = () => {
    loadingUpdate.value = true
    repository
      .updateUserInfo({
        name: form.value['name'],
        email: form.value['email'],
        profilePhone: form.value['phone'],
      })
      .then((result) => {
        toastSuccess(result.message)
        emit('update', result.data)
      })
      .catch((error) => {
        toastError(error)
      })
      .finally(() => {
        loadingUpdate.value = false
      })
  }

  const handleSubmit = () => {
    if (!form.isValid) {
      form.markAsTouched()
      return
    }
    updateUserInfo()
  }

  const updateForm = (data: UserInfoResponse) => {
    form.patchValue({
      name: data.name,
      email: data.email,
      phone: data.profilePhone ?? '',
    })
  }

  onMounted(() => {
    if (props.data) {
      updateForm(props.data)
    }
  })

  watch(
    () => props.data,
    (data) => {
      if (data) {
        updateForm(data)
      }
    }
  )
</script>

<template>
  <div class="flex items-center justify-center">
    <div class="flex w-1/3 flex-col space-y-2">
      <div class="py-2">
        <ire-form :controller="form"></ire-form>
      </div>

      <div class="flex justify-end space-x-4">
        <Button
          :loading="loadingUpdate"
          @click="handleSubmit()"
        >
          Actualizar
        </Button>

        <Button @click="openPasswordUpdateModal = true">
          Cambiar Contraseña
        </Button>
      </div>
    </div>
  </div>

  <ChangeUserPassword
    :show="openPasswordUpdateModal"
    @close="openPasswordUpdateModal = false"
    :persistent="true"
  ></ChangeUserPassword>
</template>
