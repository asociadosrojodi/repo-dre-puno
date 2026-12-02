<template>
  <div class="mx-4">
    <ire-form :controller="editionForm.getForm()"></ire-form>
    <!-- <ChipInput2
      title="Career"
      @send-chips="updateAuthorsChips($event)"
      :options="options"
      :chips="careerChips"
    ></ChipInput2> -->
    <div class="sticky bottom-0 border-t border-slate-200 bg-white px-5 py-4">
      <div class="flex flex-wrap justify-end space-x-2">
        <Button
          outline
          @click.stop="test()"
        >
          Cancelar
        </Button>
        <Button
          @click.stop="updateBook()"
          :loading="!acceptState"
        >
          Guardar
        </Button>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
  import { ref, onMounted } from 'vue'
  import { BookForm } from '../forms'
  import domain from '../domain'
  import Button from '@/common/ui/components/Button.vue'
  import {
    toastError,
    toastHandle,
    toastSuccess,
  } from '@/common/ui/services/toast.service'
  import ChipInput2 from '@/common/ui/catalog/components/ChipInput2.vue'
  import { filter } from 'rxjs'
  import { MultipleSelect } from '@/common/ire-forms/controllers/fields/multiple-select'

  const editionForm = new BookForm()
  const acceptState = ref<boolean>(true)
  const options = ref<{ label: string; value: number }[]>([])
  const selectedAuthors = ref<{ label: string; value: number }[]>([])

  const props = defineProps<{
    title: string
    categoryId: number
    id: number
    careerChips: { label: string; value: number }[] | undefined
  }>()

  const emit = defineEmits(['close-modal', 'reload-book', 'categories-loaded'])

  const test = () => {
    emit('close-modal', '')
  }

  const updateAuthorsChips = (event: any) => {
    selectedAuthors.value = event
  }

  const getCategories = () => {
    // Tengo que poner la peticion de la forma tradicional para que lance el evento correctamente
    toastHandle(async () => {
      const { data, message } = await domain.getCategory()

      const categoriesAvailable = data.categories.map((v) => {
        return {
          label: v.name,
          value: v.id,
        }
      })

      editionForm.fillCategories(categoriesAvailable)

      const careersAvailable = data.careers.map((v) => {
        return {
          textValue: v.name,
          value: v.id,
          selected: false,
        }
      })

      filterCareers(careersAvailable)

      editionForm.fillCareers(careersAvailable)

      editionForm.fillFields(props.title, props.categoryId)
    })
  }

  const filterCareers = (
    options: { textValue: string; value: number; selected: boolean }[]
  ) => {
    const careersSelected = props.careerChips?.map((v) => {
      return {
        textValue: v.label,
        value: v.value,
      }
    })

    options.forEach((option) => {
      careersSelected?.forEach((selected) => {
        if (option.value == selected.value) option.selected = true
      })
    })
  }

  const updateBook = () => {
    acceptState.value = false
    const bookData = editionForm.getData()
    console.log(bookData)
    domain
      .updateBook(props.id, bookData)
      .then(() => {
        toastSuccess('El libro se actualizo exitosamente')
        emit('reload-book', {
          title: bookData.title,
          categoryId: bookData.categoryId,
          careersId: (editionForm.form.get('careersId')! as MultipleSelect<any>)
            .selectedValues,
        })
        emit('close-modal', '')
        acceptState.value = true
      })
      .catch((error) => {
        toastError(error.message)
        acceptState.value = true
      })
  }

  onMounted(() => {
    getCategories()
  })
</script>
