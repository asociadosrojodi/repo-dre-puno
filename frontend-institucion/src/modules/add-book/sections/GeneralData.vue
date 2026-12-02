<template>
  <ire-form :controller="generalDataForm.form"></ire-form>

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
        @click.stop="save()"
        :loading="!acceptState"
      >
        Guardar
      </Button>
    </div>
  </div>

  <ModalBasic
    :open="addAuthorModal"
    @close-modal="cleanAuthorForm"
  >
    <div class="mx-4">
      <ire-form
        class=""
        :controller="authorForm.getForm()"
      ></ire-form>
    </div>
    <div class="flex w-full">
      <Button
        class="mb-2 ml-auto mr-2 mt-2"
        @click.stop="addAuthorOption()"
      >
        Guardar
      </Button>
    </div>
  </ModalBasic>

  <ModalBasic
    :size="2"
    :open="open"
    @close-modal="closeCategoryModal()"
  >
    <div class="mx-4">
      <ire-form :controller="categoryForm.getForm()"></ire-form>
      <div class="mb-2 mt-2 flex w-full">
        <Button
          :loading="acceptStateCategory"
          @click.stop="addCategory()"
          class="ml-auto"
        >
          Agregar
        </Button>
      </div>
    </div>
  </ModalBasic>
</template>
<script setup lang="ts">
  import { onMounted, ref, watch } from 'vue'
  import {
    toastError as toastError,
    toastHandle,
    toastShow,
    toastSuccess,
  } from '@/common/ui/services/toast.service'
  import { AuthorForm, CategoryForm, GeneralForm } from '../forms/forms'
  import domain from '../domain'
  import Button from '@/common/ui/components/Button.vue'
  import ModalBasic from '@/common/ui/components/ModalBasic.vue'
  import { Select } from '@/common/ire-forms'
  import { MultipleSelect } from '@/common/ire-forms/controllers/fields/multiple-select'
  import BookDomain from '../../book/domain'

  const props = defineProps<{
    parentIsOpen: boolean
  }>()

  const addAuthorModal = ref(false)

  const authorForm = new AuthorForm()
  const acceptState = ref<boolean>(true)
  const acceptStateCategory = ref<boolean>(false)

  const generalDataForm = new GeneralForm({
    onAddCategory: () => (open.value = true),
    onAddAuthor: () => (addAuthorModal.value = true),
  })
  const categoryForm = new CategoryForm()
  const open = ref<boolean>(false)
  const bookData = ref<{ bookId: number; editionId: number }>()

  const emit = defineEmits(['data-saved', 'update-estate', 'close'])

  watch(
    () => props.parentIsOpen,
    (parentIsOpen) => {
      if (!parentIsOpen) {
        generalDataForm.form.clean()
        bookData.value = undefined
      }
    }
  )

  const addCategory = () => {
    acceptStateCategory.value = true
    toastHandle(async () => {
      const result = await domain.addCategory2(categoryForm.getData())
      acceptStateCategory.value = false
      closeCategoryModal()
      const categoryIdField = generalDataForm.form.get('categoryId') as Select
      categoryIdField.updateOptions({
        options: [...categoryIdField.options, result.data],
      })
      return result.message
    })
  }

  const closeCategoryModal = () => {
    open.value = false
    categoryForm.clear()
  }

  const save = () => {
    if (!generalDataForm.form.isValid) {
      generalDataForm.form.markAsTouched()
      return
    }

    emit('update-estate')
    if (bookData.value?.editionId == undefined) {
      domain
        .createBook(generalDataForm.getBookData2())
        .then((result) => {
          bookData.value = {
            bookId: result.data.book.id!,
            editionId: result.data.edition.id!,
          }
          toastShow('Libro agregado exitosamente', 'success')
          emit('data-saved', bookData.value)
        })
        .catch((error) => {
          toastError(error.message)
        })
        .finally(() => {
          emit('update-estate')
        })
    } else {
      BookDomain.updateBook(
        bookData.value.bookId,
        generalDataForm.getOnlyBookData()
      ).catch((error) => {
        toastError(error.message)
      })

      BookDomain.updateEdition(
        bookData.value.editionId,
        generalDataForm.getEditionData()
      )
        .then(() => {
          toastSuccess('Se actualizaron los datos')
        })
        .catch((error) => {
          toastError(error.message)
        })
        .finally(() => {
          emit('update-estate')
        })
    }
  }

  const setForm = () => {
    domain
      .getSelectOptions()
      .then((result) => {
        const authorsIdField = generalDataForm.form.get(
          'authorsId'
        ) as MultipleSelect<any>
        authorsIdField.updateOptions(
          result.data.authors.map((a) => ({
            value: a.id,
            textValue: `${a.lastname}, ${a.name}`,
          }))
        )
      })
      .catch((error) => {
        toastError(error.message)
      })
  }

  const cleanAuthorForm = () => {
    authorForm.clear()
    addAuthorModal.value = false
  }

  const addAuthorOption = () => {
    toastHandle(async () => {
      const result = await domain.addAuthor(authorForm.getData())
      setForm()
      cleanAuthorForm()
      return result.message
    })
  }

  const getAllSelectOptions = () => {
    domain
      .getSelectOptions2()
      .then(({ data }) => {
        generalDataForm.form
        const categoriesField = generalDataForm.form.get('categoryId') as Select
        categoriesField.updateOptions({ options: data.categories })

        const authorsIdField = generalDataForm.form.get(
          'authorsId'
        ) as MultipleSelect<any>
        authorsIdField.updateOptions(
          data.authors.map(({ value, label }) => ({ value, textValue: label }))
        )

        const careersIdField = generalDataForm.form.get(
          'careersId'
        ) as MultipleSelect<any>
        careersIdField.updateOptions(
          data.careers.map(({ value, label }) => ({ value, textValue: label }))
        )
      })
      .catch((error) => {
        toastError(error.message)
      })
  }

  onMounted(() => {
    getAllSelectOptions()
    // console.log(
    //   'El book y edition id son',
    //   bookData.value?.bookId,
    //   bookData.value?.editionId
    // )
  })
</script>
