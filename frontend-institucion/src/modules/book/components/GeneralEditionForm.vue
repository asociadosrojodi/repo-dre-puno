<template>
  <ire-form :controller="editionForm.getForm()"></ire-form>

  <ModalBasic
    :size="2"
    :open="addAuthorModal"
    @close-modal="cleanAuthorForm()"
  >
    <div class="mx-4">
      <ire-form
        class=""
        :controller="authorForm.getForm()"
      ></ire-form>
    </div>
    <div class="flex w-full">
      <Button
        class="mt-2 ml-auto mb-2 mr-2"
        @click.stop="addAuthorOption()"
      >
        Guardar
      </Button>
    </div>
  </ModalBasic>

  <div class="sticky bottom-0 border-t border-slate-200 bg-white px-5 py-4">
    <div class="flex flex-wrap justify-end space-x-2">
      <Button
        outline
        @click.stop="emit('close')"
      >
        Cerrar
      </Button>
      <Button
        @click.stop="saveButton()"
        :loading="!acceptState"
      >
        Guardar
      </Button>
    </div>
  </div>
</template>
<script setup lang="ts">
  import {
    toastError,
    toastHandle,
    toastSuccess,
  } from '@/common/ui/services/toast.service'
  import { ButtonHTMLAttributes, onMounted, ref } from 'vue'
  import { EditionForm, AuthorForm } from '../forms'
  import BookDomain from '../../add-book/domain'
  import domain from '../domain'
  import ChipInput2 from '@/common/ui/catalog/components/ChipInput2.vue'
  import Button from '@/common/ui/components/Button.vue'
  import ModalBasic from '@/common/ui/components/ModalBasic.vue'
  import { MultipleSelect } from '@/common/ire-forms/controllers/fields/multiple-select'

  const editionForm = new EditionForm({
    onAddAuthor: () => (addAuthorModal.value = true),
  })
  const authorForm = new AuthorForm()
  const acceptState = ref<boolean>(true)
  const selectedAuthors = ref<{ label: string; value: number }[]>()
  const inputAuthors = ref<{ label: string; value: number }[]>()
  const actualEditionId = ref<number | null>(null)
  const editionId = ref<number | undefined>(undefined)
  const showChips = ref<boolean>(false)
  const addAuthorModal = ref(false)

  const props = defineProps<{
    bookId: number | undefined
    edition?: Edition | undefined
  }>()

  const emit = defineEmits([
    'reload-edition',
    'close-modal',
    'update-state',
    'data-sent',
    'close',
  ])

  const cleanAuthorForm = () => {
    addAuthorModal.value = false
    authorForm.getForm().clean()
  }

  const setForm = () => {
    console.log('La edicion es', props.edition)
    toastHandle(async () => {
      const result = await BookDomain.getSelectOptions()

      // then
      const authorsIdField = editionForm.form.get(
        'authorsId'
      ) as MultipleSelect<any>

      const careersAvailable = result.data.authors.map((a) => ({
        value: a.id,
        textValue: `${a.lastname}, ${a.name}`,
        selected: false,
      }))

      careersAvailable.forEach((available) => {
        props.edition?.authors.forEach((selected) => {
          if (selected.value == available.value) available.selected = true
        })
      })

      authorsIdField.updateOptions(careersAvailable)
    })
  }

  const addAuthorOption = () => {
    toastHandle(async () => {
      const result = await BookDomain.addAuthor(authorForm.getData())

      setForm()
      return result.message
    })
  }

  const test = () => {
    emit('close-modal', '')
  }

  const saveButton = () => {
    if (props.edition == undefined) {
      sendGeneralData()
    } else {
      updateEditionData()
    }
  }

  const sendGeneralData = () => {
    emit('update-state')
    acceptState.value = false
    domain
      .saveEdition(editionForm.getData(props.bookId!))
      .then((result) => {
        toastSuccess('Se actualizaron los datos generales')
        actualEditionId.value = result.data.id!
        editionId.value = result.data.id!
        emit('reload-edition', '')
        emit('data-sent', result.data)
      })
      .catch((error) => {
        toastError(error.message)
      })
      .finally(() => {
        acceptState.value = true
        emit('update-state')
      })
  }

  const updateEditionData = () => {
    emit('update-state')
    domain
      .updateEdition(props.edition!.id, editionForm.getData(0))
      .then(() => {
        emit('reload-edition', '')
        toastSuccess('Se actualizaron los datos de la edicion')
      })
      .catch((error) => {
        toastError(error.message)
      })
      .finally(() => {
        emit('update-state')
      })
  }

  const setCompleteForm = () => {
    editionForm.setData({
      editorial: props.edition!.editorial!,
      isbn: props.edition!.isbn,
      numberEdition: props.edition!.numberEdition,
      numberPages: props.edition!.numberPages!,
      authorsId: [],
    })

    inputAuthors.value = props.edition?.authors
    selectedAuthors.value = props.edition?.authors
    showChips.value = true
  }

  onMounted(() => {
    setForm()

    if (props.edition != undefined) {
      setCompleteForm()
    } else {
      showChips.value = true
    }
  })

  interface Edition {
    id: number
    numberEdition: number
    isbn: string
    numberPages: number
    editorial: string
    authors: {
      label: string
      value: number
    }[]
  }
</script>
