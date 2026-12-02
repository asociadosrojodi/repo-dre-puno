<template>
  <ire-form :controller="dublinForm.getForm()"></ire-form>
  <div
    class="sticky bottom-0 mt-4 border-t border-slate-200 bg-white px-5 py-4"
  >
    <div class="flex flex-wrap justify-end space-x-2">
      <Button
        outline
        @click.stop="emit('close')"
      >
        Cerrar
      </Button>
      <Button
        @click="save()"
        :loading="!acceptState"
      >
        Guardar
      </Button>
    </div>
  </div>
</template>
<script setup lang="ts">
  import { onMounted, onUnmounted, ref, watch } from 'vue'
  import domain from './domain'
  import { DublinForm } from './forms/forms'
  import Button from '@/common/ui/components/Button.vue'
  import { toastError, toastShow } from '@/common/ui/services/toast.service'
  import { DublinFormDTO } from './models'

  const props = defineProps<{
    parentIsOpen?: boolean
    editionId: number
    dublinCore?: DublinFormDTO | null
  }>()

  const dublinForm = new DublinForm()
  const acceptState = ref(true)

  // const emit = defineEmits(['dublin-saved', 'update-estate', 'close'])
  const emit = defineEmits<{
    (e: 'dublin-saved', dublinCoreId: DublinFormDTO): void
    (e: 'update-state'): void
    (e: 'close'): void
  }>()

  watch(
    () => props.parentIsOpen,
    (parentIsOpen) => {
      if (!parentIsOpen) {
        dublinForm.getForm().clean()
      }
    }
  )

  const save = () => {
    const form = dublinForm.getForm()
    if (!form.isValid) {
      form.state
      form.markAsTouched()
      return
    }
    // var myResult: any

    // if (props.dublinCore == null) {
    // // console.log('Al crear', dublinForm.getDublinData(props.editionId))

    if (props.dublinCore == null) {
      emit('update-state')
      domain
        .createDublin(dublinForm.getDublinData(props.editionId))
        .then((result) => {
          // emit('dublin-saved', result.data.id!)
          emit('dublin-saved', result.data)
          toastShow('Dublin Core agregado exitosamente', 'success')
          // myResult = result
        })
        .catch((error) => {
          toastError(error.message)
        })
        .finally(() => {
          // emit('dublin-saved', myResult.data.id)
          emit('update-state')
        })
    } else {
      emit('update-state')
      const dublinId = props.dublinCore?.id
      domain
        .updateDublin(dublinId!, dublinForm.getDublinData(props.editionId))
        .then((result) => {
          emit('dublin-saved', result.data)
          toastShow('Dublin Core actualizado exitosamente', 'success')
          // myResult = result
        })
        .catch((error) => {
          toastError(error.message)
        })
        .finally(() => {
          // emit('dublin-saved', myResult.data.id)
          emit('update-state')
        })
    }
  }

  const setData = () => {
    if (props.dublinCore) dublinForm.setData(props.dublinCore)
  }

  onMounted(() => {
    setData()
  })

  onUnmounted(() => {
    dublinForm.getForm().clean()
  })
</script>
