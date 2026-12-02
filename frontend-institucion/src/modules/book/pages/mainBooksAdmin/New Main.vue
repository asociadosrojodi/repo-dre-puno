<template>
  <Overlay
    :loader="downloadSpinner"
    title="Cargando..."
    translate="no"
  >
    <PageLayout :border="false" translate="no">
      <template #title> Libros Asignados </template>

      <template #actions>
        <div class="flex flex-auto select-none items-center px-3 text-xl" translate="no">
          <i
            @click="
              () => {
                layout = false
                changePage(0)
              }
            "
            :class="!layout ? 'text-blue-400' : ''"
            class="bi bi-border-all cursor-pointer"
          ></i>
          <div class="flex px-2">|</div>
          <i
            @click="
              () => {
                layout = true
                changePage(0)
              }
            "
            :class="layout ? 'text-blue-400' : ''"
            class="bi bi-list-task cursor-pointer"
          ></i>
        </div>
      </template>

      <div class="flex flex-row space-x-4" translate="no">
        <div class="w-1/4">
          <ire-form :controller="form"></ire-form>
        </div>
        <div class="w-3/4">
          <InputSearch
            :input="search"
            :total="total"
            @change="setSearch($event)"
          />
        </div>
      </div>

      <div class="p-5" translate="no">
        <div v-if="!isLoading">
          <div
            v-if="!layout"
            class="auto-grid mx-auto justify-center"
          >
            <Item2
              v-for="({ show, book }, index) in books"
              :key="book.id"
              :show="show"
              :book="book"
              @dropDownChange="handleDrodDownChange(index, $event)"
              @preview="previewModal(book, index)"
              @download="download(book.lastEdition)"
            ></Item2>
          </div>

          <div v-if="layout">
            <BookList :books="books"></BookList>
          </div>

          <div
            v-if="total > pageSize"
            class="p-2"
          >
            <Pagination3
              :index="page"
              :length="Math.ceil(total / pageSize)"
              @selected="changePage($event)"
            ></Pagination3>
          </div>

          <div
            v-if="books && books.length === 0"
            class="m-8 text-center text-slate-500"
          >
            {{ search ? 'No hay resultados' : 'Aún no existen libros' }}
          </div>
        </div>

        <div
          class="flex justify-center text-lg"
          v-else
        >
          <Spinner2 class="m-8"></Spinner2>
        </div>
      </div>
    </PageLayout>

    <ModalBasic
      :loading="modalPreviewLoading"
      :open="previewBookModal"
      @close-modal="previewBookModal = false"
      :persistent="true"
    >
      <embed
        v-if="previewBookModal"
        :src="pdfBase64"
        width="100%"
        height="600"
      />
    </ModalBasic>
  </Overlay>
</template>

<script setup lang="ts">
  import ModalBasic from '../../../../common/ui/components/ModalBasic.vue'
  import { onMounted, onUpdated, ref, watch } from 'vue'
  import domain from '../../domain'
  import Pagination3 from '@/common/ui/components/Pagination3.vue'
  import Spinner2 from '@/common/ui/components/Spinner2.vue'
  import PageLayout from '@/common/ui/components/layout/PageLayout.vue'
  import Item2 from '../main/Item2.vue'
  import InputSearch from '@/common/ui/components/InputSearch.vue'
  import { FormBuilder } from '@/common/ire-forms'
  import { toastError } from '@/common/ui/services/toast.service'
  import BookList from './BookList.vue'
  import { BookEdition, FullBook } from '../../models'
  import Overlay from '@/common/ui/components/Overlay.vue'

  const isLoading = ref<boolean>(true)
  const layout = ref(false)
  const search = ref<string>('')
  const career = ref<number>(0)
  const page = ref(0)
  const pageSize = ref(0)
  const total = ref(0)
  const books = ref<{ show: boolean; book: FullBook }[]>()
  const downloadSpinner = ref<boolean>(false)
  const pdfBase64 = ref<string>()
  const previewBookModal = ref<boolean>(false)
  const modalPreviewLoading = ref<boolean>()

  const getSelect = () => {
    domain
      .getSelectOptionsAdmin()
      .then((result) => {
        result.data.careers.splice(0, 0, {
          id: 0,
          name: 'Todas las carreras',
        })
        form.fields.select.updateOptions({
          options: result.data.careers.map((item) => ({
            label: item.name,
            value: item.id,
          })),
        })
        form.fields.select.index = 0
      })
      .catch((error) => {
        toastError(error.message)
      })
      .finally()
  }

  const getBooks = () => {
    isLoading.value = true
    domain
      .getBooks3(page.value, search.value, career.value)
      .then((result) => {
        page.value = result.data.page
        pageSize.value = result.data.pageSize
        total.value = result.data.total
        books.value = result.data.books.map((item) => ({
          show: false,
          book: item,
        }))
      })
      .catch((error) => {
        toastError(error.message)
      })
      .finally(() => {
        isLoading.value = false
      })
  }

  const form = FormBuilder.build2({
    fields: {
      select: {
        controlType: 'select',
        options: [],
        required: false,
        onValueChange: (value) => {
          if (value !== null) {
            career.value = value
            page.value = 0
          }
        },
      },
    },
  })

  const setSearch = (input: string) => {
    search.value = input
    page.value = 0
    getBooks()
  }

  const changePage = (index: number) => {
    page.value = index
    getBooks()
  }

  const handleDrodDownChange = (index: number, state: boolean) => {
    books.value?.splice(index, 1, {
      ...books.value![index],
      show: state,
    })
  }

  const previewModal = (book: FullBook, index: number) => {
    handleDrodDownChange(index, false)
    const lastEdition = book.lastEdition.sort((a, b) => b.id - a.id)[0]
    downloadSpinner.value = true
    domain
      .downloadFileAdmin(lastEdition?.id as number)
      .then((result) => {
        const pdf = result.data
        const binaryString = atob(
          `data:application/pdf;base64,${pdf}`.split(',')[1]
        )

        const length = binaryString.length
        const bytes = new Uint8Array(length)
        for (let i = 0; i < length; i++) {
          bytes[i] = binaryString.charCodeAt(i)
        }

        const blob = new Blob([bytes], { type: 'application/pdf' })

        const blobUrl = URL.createObjectURL(blob)
        pdfBase64.value = blobUrl
        previewBookModal.value = true
      })
      .catch((error) => {
        toastError(error.message)
      })
      .finally(() => {
        downloadSpinner.value = false
      })
  }

  const download = (editions: Array<BookEdition>) => {
    const lastEdition = editions.sort((a, b) => b.id - a.id)[0]
    downloadSpinner.value = true
    domain
      .downloadFileAdmin(lastEdition?.id as number)
      .then((result) => {
        const pdf = result.data
        const linkSource = `data:application/pdf;base64,${pdf}`
        const downloadLink = document.createElement('a')
        const fileName = `${lastEdition?.front}.pdf`
        downloadLink.href = linkSource
        downloadLink.download = fileName
        downloadLink.click()
      })
      .catch((error) => {
        toastError(error.message)
      })
      .finally(() => {
        downloadSpinner.value = false
      })
  }

  watch(career, () => {
    getBooks()
  })

  onMounted(() => {
    page.value = 0
    getSelect()
    getBooks()
  })

  onUpdated(() => {
    console.log('Renderizado completado', { page: page.value })
  })
</script>

<style>
  /* Estilos para la barra de desplazamiento vertical */
  .custom-scrollbar::-webkit-scrollbar {
    width: 8px; /* Ancho de la barra de desplazamiento */
  }

  .custom-scrollbar::-webkit-scrollbar-thumb {
    background-color: #4a90e2; /* Color del pulgar (scrollbar thumb) */
    border-radius: 4px; /* Radio de borde del pulgar */
  }

  .custom-scrollbar::-webkit-scrollbar-track {
    background-color: #f1f1f1; /* Color de fondo de la barra de desplazamiento */
  }
</style>
