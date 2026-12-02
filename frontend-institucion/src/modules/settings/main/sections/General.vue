<script setup lang="ts">
  import { FormBuilder, Validators } from '@/common/ire-forms'
  import Section from '../components/Section.vue'
  import Button from '@/common/ui/components/Button.vue'
  import { onMounted, ref } from 'vue'
  import domain from '../../domain'
  import DialogModal from '@/common/ui/catalog/components/DialogModal.vue'
  import { computed } from '@vue/reactivity'
  import { SystemConfigurationModel } from '../../models'
  import MultipleInput from '../components/MultipleInput.vue'
  import { toastError, toastSuccess } from '@/common/ui/services/toast.service'
  import { Patterns } from '@/common/ire-forms/validators/validators'

  // Props
  const props = defineProps<{
    config?: SystemConfigurationModel
  }>()

  const emit = defineEmits(['update'])

  // Refs
  const errorMessage = ref<string | null>(null)
  const loading = ref(false)
  const showModal = computed(() => errorMessage.value !== null)
  const supportEmails = ref<string[]>([])
  const linkName = ref('')
  const linkUrl = ref('')

  // Hooks
  onMounted(() => {
    if (props.config !== undefined) {
      form.get('app')?.setValue(props.config.applicationName ?? '')
      supportEmails.value = props.config.supportEmails
        ? props.config.supportEmails.toString().split(',')
        : []
      linkName.value = props.config.linkName ?? ''
      linkUrl.value = props.config.linkUrl ?? ''
    }
  })

  // Data
  const form = FormBuilder.build({
    fields: {
      app: FormBuilder.textInput({
        label: 'Nombre de la aplicacion',
        validators: [Validators.minLenght(4)],
      }),
    },
  })

  const handleSubmit = async () => {
    if (!form.isValid) {
      form.markAsTouched()
      return
    }

    loading.value = true
    errorMessage.value = null
    domain
      .updateInfo({
        applicationName: form.value['app'],
        supportEmails: supportEmails.value.toString(),
        linkName: linkName.value,
        linkUrl: linkUrl.value,
      })
      .then((result) => {
        toastSuccess('Datos actualizados correctamente')
        form.patchValue({
          app: result.data.applicationName ?? '',
        })
        emit('update')
      })
      .catch((error) => {
        toastError(error.message)
        errorMessage.value = error.message
      })
      .finally(() => {
        loading.value = false
      })
  }
</script>
<style>
  .link-title {
    font-weight: 500;
    font-size: 0.875rem;
    line-height: 1.5715;
    margin-bottom: 0.25rem;
    color: rgb(71 85 105);
  }
</style>
<template>
  <Section>
    <template #title> General </template>

    <div class="py-2">
      <div class="py-2">
        <ire-form :controller="form"></ire-form>
      </div>
      <MultipleInput
        class="py-2"
        label="Correos de soporte"
        :items="supportEmails"
        @change="supportEmails = $event"
        :validators="[Patterns.email]"
      >
      </MultipleInput>
    </div>

    <div class="flex justify-end">
      <Button
        :loading="loading"
        @click="handleSubmit()"
      >
        Guardar
      </Button>
    </div>
  </Section>

  <DialogModal
    :modalOpen="showModal"
    v-on:close-modal="errorMessage = null"
    :message="errorMessage!"
    :type="2"
  ></DialogModal>
</template>
