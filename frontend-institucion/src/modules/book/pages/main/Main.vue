<template>
  <Overlay
    :loader="downloadSpinner"
    title="Cargando..."
    translate="no"
  >
    <PageLayout :border="false">
      <template #title> Repositorio </template>

      <template #actions>
        <Button @click="addBookModal = true"> Agregar </Button>
        <div
          class="flex flex-auto select-none items-center px-3 text-xl"
          translate="no"
        >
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

      <div>
        <InputSearch
          :input="search"
          :total="total"
          @change="setSearch($event)"
        />
      </div>

      <div
        class="p-5"
        translate="no"
      >
        <div v-if="!isLoading">
          <div
            v-if="!layout"
            class="auto-grid mx-auto justify-center"
          >
            <Item
              v-for="({ book, show }, index) in books"
              :key="book.id"
              :show="show"
              :book="book"
              @toggleDownloadable="
                toggleDownloadable(book.id!, !book.isPrintable!, index)
              "
              @dropDownChange="handleDrodDownChange(index, $event)"
              @preview="previewModal(book, index)"
              @edit="setModalEdit2(book, index)"
              @delete="deleteBook(book.id!, index, book.title)"
              @editions="
                goTo('books/editions?page=' + page + '&book=' + book.id)
              "
              @download="download(book.editions)"
            ></Item>
          </div>

          <div v-if="layout">
            <BookList
              :booklist="books"
              @toggleDownloadable="
                toggleDownloadable(
                  $event.book.id!,
                  !$event.book.isPrintable!,
                  $event.index
                )
              "
              @dropDownChange="handleDrodDownChange($event.index, $event.state)"
              @preview="previewModal($event.book, $event.index)"
              @edit="setModalEdit2($event.book, $event.index)"
              @delete="deleteBook($event.id!, $event.index, $event.title)"
              @editions="
                goTo('books/editions?page=' + page + '&book=' + $event)
              "
              @download="download($event.editions)"
            ></BookList>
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
      :open="massiveImport"
      @close-modal="massiveImport = false"
      :size="1"
    >
      <div
        class="mt-[-0.2em] mb-4 w-full border-t"
        translate="no"
      ></div>
      <div
        class="mx-5 flex h-[25rem] flex-col"
        translate="no"
      >
        <div
          class="flex-1 cursor-pointer items-center text-blue-500 underline hover:text-blue-700"
        >
          Descargue el formato excel
        </div>
        <div
          class="flex flex-[4] cursor-pointer items-center justify-center rounded-md border-[1.8px] border-dashed border-black text-black hover:text-blue-600"
        >
          Cargar archivo excel a importar
        </div>
        <div class="flex flex-[2] flex-row items-center">
          <Button
            outline
            @click.stop=""
          >
            Cancelar
          </Button>
          <Button @click.stop=""> Continuar </Button>
        </div>
      </div>
    </ModalBasic>

    <AddBook
      :open="addBookModal"
      @reload-books="getBooks()"
      @close="addBookModal = false"
      translate="no"
    ></AddBook>

    <ModalBasic
      :loading="modalPreviewLoading"
      :open="previewBookModal"
      @close-modal="previewBookModal = false"
      :persistent="true"
      translate="no"
    >
      <embed
        v-if="previewBookModal"
        :src="pdfBase64"
        width="100%"
        height="600"
      />
    </ModalBasic>

    <ModalBasic
      :loading="modalEditLoading"
      :open="editBookModal"
      @close-modal="editBookModal = false"
      :persistent="true"
      translate="no"
    >
      <EditBook
        @close-modal="editBookModal = false"
        @reload-book="bookUpdated($event)"
        v-if="editBookModal"
        :title="titleBook!"
        :category-id="categoriesBook!"
        :career-chips="careerChips"
        :id="bookId!"
        :is-free="isFreeBook"
        translate="no"
      >
      </EditBook>
    </ModalBasic>

    <DialogModal
      :modal-open="modalOpen"
      :message="modalMessage"
      :type="modalType"
      @close-modal="modalOpen = false"
    ></DialogModal>
  </Overlay>
</template>

<script setup lang="ts">
  import ModalBasic from '../../../../common/ui/components/ModalBasic.vue'
  import { onMounted, onUpdated, ref } from 'vue'
  import domain from '../../domain'
  import EditBook from '../../modals/EditBook.vue'
  import { BookEdition, CompleteBook } from '../../models'
  import DialogModal from '../../../../common/ui/catalog/components/DialogModal.vue'
  import Button from '@/common/ui/components/Button.vue'
  import router from '@/router'
  import { toastError } from '@/common/ui/services/toast.service'
  import AddBook from '../../../add-book/AddBook.vue'
  import {
    modalConfirmation,
    modalShow,
  } from '@/common/ui/services/modal.service'
  import Pagination3 from '@/common/ui/components/Pagination3.vue'
  import { useRoute } from 'vue-router'
  import Spinner2 from '@/common/ui/components/Spinner2.vue'
  import PageLayout from '@/common/ui/components/layout/PageLayout.vue'
  import Item from './Item.vue'
  import InputSearch from '@/common/ui/components/InputSearch.vue'
  import BookList from './BookList.vue'
  import Overlay from '@/common/ui/components/Overlay.vue'

  const addBookModal = ref(false)
  const massiveImport = ref(false)
  const modalType = ref<number>(1)
  const modalMessage = ref<string>()
  const modalOpen = ref<boolean>()
  const bookId = ref<number>()
  const titleBook = ref<string>()
  const categoriesBook = ref<number>()
  const isFreeBook = ref<boolean>()
  const editBookModal = ref<boolean>(false)
  const pdfBase64 = ref<string>()
  const previewBookModal = ref<boolean>(false)
  const modalPreviewLoading = ref<boolean>()
  const careerChips = ref<{ label: string; value: number }[]>()
  const editingBook = ref<CompleteBook>()
  const modalEditLoading = ref<boolean>()
  const downloadSpinner = ref<boolean>(false)

  const isLoading = ref<boolean>(true)
  const layout = ref(false)
  const search = ref<string>('')
  const page = ref(0)
  const pageSize = ref(0)
  const total = ref(0)
  const books = ref<{ show: boolean; book: CompleteBook }[]>()

  const setSearch = (input: string) => {
    search.value = input
    getBooks()
  }

  const changePage = (index: number) => {
    page.value = index
    getBooks()
  }

  const getBooks = () => {
    isLoading.value = true
    domain
      .getBooks2(page.value, search.value)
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

  const bookUpdated = (book: any) => {
    editingBook.value!.title = book.title
    editingBook.value!.categoryId = book.categoryId
    editingBook.value!.careers = book.careersId.map((v: any) => {
      return { id: v, name: '' }
    })
    editingBook.value = undefined
  }

  const goTo = (url: string) => {
    router.push(url)
  }

  const handleDrodDownChange = (index: number, state: boolean) => {
    books.value?.splice(index, 1, {
      ...books.value![index],
      show: state,
    })
  }

  const previewModal = async (book: CompleteBook, index: number) => {
    handleDrodDownChange(index, false);
    const lastEdition = book.editions.sort((a, b) => b.id - a.id)[0];
    downloadSpinner.value = true;

    try {
      const blob = await domain.downloadFile(lastEdition?.id as number);

      const blobUrl = URL.createObjectURL(blob);
      pdfBase64.value = blobUrl;
      previewBookModal.value = true;
    } catch (error) {
      toastError(error instanceof Error ? error.message : 'Ocurrió un error');
    } finally {
      downloadSpinner.value = false;
    }
  };

  const setModalEdit2 = (book: CompleteBook, index: number) => {
    editingBook.value = book
    handleDrodDownChange(index, false)
    titleBook.value = book.title
    categoriesBook.value = book.categoryId
    editBookModal.value = true
    bookId.value = book.id
    careerChips.value = book.careers.map((v) => ({
      label: v.name,
      value: v.id,
    }))
  }

  const deleteBook = async (id: number, index: number, title: string) => {
    const flag = await modalConfirmation({
      title: 'Eliminar libro',
      content: 'Esta accion es irreversible',
      type: 'warning',
    })

    if (!flag) return

    handleDrodDownChange(index, false)
    domain
      .deleteBook(id)
      .then(() => {
        modalShow({ content: `Se eliminó el libro ${title}` })
        getBooks()
      })
      .catch((error) => {
        toastError(error.message)
      })
      .finally(() => {})
  }

  const download = async (editions: Array<BookEdition>) => {
    const lastEdition = editions.sort((a, b) => b.id - a.id)[0];
    downloadSpinner.value = true;
    try {
      const blob = await domain.downloadFile(lastEdition?.id as number);
      const name = lastEdition?.front
        ?.replace('.png', '')
        .replace('.jpg', '')
        .replace('.jpeg', '')
        .replace('.webp', '')
        .replace('.gif', '');
      const fileName = `${name}.pdf`;
      const url = URL.createObjectURL(blob);
      const downloadLink = document.createElement('a');
      downloadLink.href = url;
      downloadLink.download = fileName;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
      URL.revokeObjectURL(url);
    } catch (error) {
      toastError(error instanceof Error ? error.message : 'Ocurrió un error');
    } finally {
      downloadSpinner.value = false;
    }
  };

  const toggleDownloadable = async (id: number, state: boolean, book: any) => {
    domain
      .toggleDownloadable(id, state)
      .then(() => {
        state = !state
      })
      .catch((error) => {
        toastError(error.message)
      })
      .finally(() => {})
  }

  onMounted(() => {
    page.value = 0
    getBooks()
  })

  onUpdated(() => {
    console.log('Renderizado completado', { page: page.value })
  })
</script>

<style>
  .custom-scrollbar::-webkit-scrollbar {
    width: 8px;
  }

  .custom-scrollbar::-webkit-scrollbar-thumb {
    background-color: #4a90e2;
    border-radius: 4px;
  }

  .custom-scrollbar::-webkit-scrollbar-track {
    background-color: #f1f1f1;
  }
</style>
