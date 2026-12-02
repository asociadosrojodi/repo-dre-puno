<template>
    <ModalBasic
      :open="show"
      title="Baja masiva de estudiantes"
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
          <Button @click="create"> Dar de baja </Button>
        </div>
      </div>
    </ModalBasic>
  </template>
  
  <script setup lang="ts">
    import Button from '@/common/ui/components/Button.vue'
    import ModalBasic from '@/common/ui/components/ModalBasic.vue'
    import { FormBuilder, Validators } from '@/common/ire-forms'
    import { ref, watch } from 'vue'
    const props = defineProps<{
      show: boolean
      persistent: boolean
    }>()
  
    const loading = ref(false)
  
    const emit = defineEmits<{
      (e: 'close'): void
      (e: 'update'): void
      (e: 'delete', data: String[]): void
    }>()
  
    const form = FormBuilder.build2({
      fields: {
        dni: {
          controlType: 'textArea',
          label: 'Ingrese los DNI separados por salto de linea',
          validators: [Validators.masiveDrop],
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
      form.reset()
      loading.value = false
    }
  
    const create = () => {
      if (!form.isValid) {
        form.markAsTouched()
        return
      }
  
      const studentDNIs= form.fields.dni.value.split('\n').map((dni) => dni.trim());
      emit('delete', studentDNIs)

    }
  
    const close = (updateFlag?: boolean) => {
      emit('close')
      if (updateFlag) {
        emit('update')
      }
    }
  </script>
  