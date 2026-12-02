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

  const emit = defineEmits<{
    (e: 'update', data: UserInfoResponse): void
  }>()

  const form = FormBuilder.build({
    fields: {
      name: FormBuilder.textInput({
        label: 'Nombres',
        validators: [Validators.minLenght(4)],
      }),
      lastname: FormBuilder.textInput({
        label: 'Apellidos',
        validators: [Validators.minLenght(4)],
      }),
      a: FormBuilder.fieldset({
        layout: Layouts.autoGrid,
        fields: {
          email: FormBuilder.textInput({
            label: 'Email',
            validators: [Validators.email],
          }),
          phone: {
            controlType: 'textInput',
            label: 'Teléfono',
            required: true,
            validators: [Validators.peruPhone],
          },
        },
      }),
      // bio: FormBuilder.textArea({
      //
      //   required: false,
      //   label: 'Bio',
      // }),
      // FormBuilder.fieldset({
      //   layout: Layouts.autoGrid,
      //   fields: [
      //     gender: FormBuilder.radios({
      //
      //       label: 'Gender',
      //       options: [
      //         { value: 1, label: 'Famale' },
      //         { value: 2, label: 'Male' },
      //       ],
      //     }),
      //     privacy: FormBuilder.radios({
      //
      //       label: 'Privacy',
      //       options: [
      //         { value: 1, label: 'Public' },
      //         { value: 2, label: 'Private' },
      //       ],
      //     }),
      //   ],
      // }),
    },
  })

  // Requests
  const updateUserInfo = () => {
    loadingUpdate.value = true
    // const bio = form.value['bio'] as string
    repository
      .updateUserInfo({
        name: form.value['name'],
        lastname: form.value['lastname'],
        email: form.value['email'],
        profilePhone: form.value['phone'],
        // profileBiography: bio.length > 0 ? bio : undefined,
        // profileGenderId: form.value['gender'],
        // profilePrivacyId: form.value['privacy'],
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

  // Methods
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
      lastname: data.lastname,
      // bio: data.profileBiography ?? '',
      // gender: data.profileGenderId,
      // privacy: data.profilePrivacyId,
      phone: data.profilePhone,
    })
  }

  // Hooks
  onMounted(() => {
    if (props.data) {
      updateForm(props.data)
    }
  })

  // Change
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
  <div>
    <ire-form :controller="form"></ire-form>
    <div class="mt-4 flex justify-end">
      <Button
        :loading="loadingUpdate"
        @click="handleSubmit()"
      >
        Actualizar
      </Button>
    </div>
  </div>
</template>
