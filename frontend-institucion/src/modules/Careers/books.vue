<template>
  <PageLayout :border="false">
    <template #title>
      <router-link
        class="cursor-pointer hover:text-indigo-700"
        :to="'/careers'"
      >
        <i class="bi bi-arrow-left"></i
      ></router-link>
      {{ mode == 'assign' ? 'Asignar libros' : 'Desasignar libros' }}
    </template>
    <!-- <template #actions></template> -->
    <div
      class="flex"
      translate="no"
    >
      <div
        v-if="total > 0 && !isLoading"
        class="mx-auto w-[80%]"
      >
        <div class="mx-auto flex flex-col sm:flex-row">
          <!-- <InputSearch
          class="w-full pb-2"
          :debounced="400"
          :input="inputSearch"
          :placeholder="'Buscar libros ...'"
          @change="onChangeInput($event)"
        /> -->
          <!-- <div class="mb-4"></div> -->
        </div>
        <div
          :class="mode === 'assign' ? 'flex' : 'hidden'"
          class="mx-auto flex flex-col sm:flex-row"
        >
          <!-- <div class="sm:flex-1">{{ books.length }} resultados</div> -->
          <div class="mb-2 sm:mb-0 sm:flex-[4]">
            <!-- <label
              class="mr-2"
              for="selectAll"
              >Seleccionar todos</label
            >
            <input
              id="selectAll"
              type="checkbox"
              @click="checkAll($event)"
            /> -->
            <div class="m-3">
              <!-- Start -->
              <label class="flex items-center">
                <input
                  ref="selectAll"
                  id="selectAll"
                  type="checkbox"
                  @click="checkAll($event)"
                  class="form-checkbox"
                />
                <span class="ml-2 text-sm">Seleccionar todos</span>
              </label>
              <!-- End -->
            </div>
          </div>
          <Button @click.stop="sendAssignedBooks()">
            Asignar {{ assignedBooks.length }} libros seleccionados
          </Button>
        </div>
        <div
          v-if="!isLoading"
          class="mx-auto mt-4"
        >
          <div
            ref="booksCatalog"
            class="auto-grid justify-center sm:justify-start"
          >
            <!-- Card 1 -->
            <div
              v-for="(book, index) in books"
              :key="index"
              :class="'card' + book.id"
              class="select-none overflow-hidden rounded-sm border border-slate-200 bg-white shadow-lg transition-all duration-200"
            >
              <div class="flex h-full flex-col">
                <!-- Image -->
                <div
                  class="relative flex"
                  :class="mode == 'assign' ? 'cursor-pointer' : ''"
                >
                  <img
                    class="mx-auto aspect-[3/4] w-full object-cover"
                    :src="
                getStorageUrl(book.editions[0].front) == null ? ImgAsset
                    : getStorageUrl(book.editions[0].front)!
                "
                    alt="Application 22"
                  />
                  <div class="absolute right-0 top-0 mr-4 mt-4">
                    <!-- <input
                      class="form-checkbox"
                      type="checkbox"
                      id="bookCheckbox"
                      :value="book.id"
                      :class="[
                        mode == 'assign' ? 'flex' : 'hidden',
                        'myCheckbox' + book.id,
                      ]"
                      @change="assignBook(book.id!, $event)"
                    /> -->
                    <input
                      class="form-checkbox"
                      type="checkbox"
                      id="bookCheckbox"
                      :value="book.id"
                      :class="[
                        mode == 'assign' ? 'flex' : 'hidden',
                        'myCheckbox' + book.id,
                      ]"
                    />
                    <div class="">
                      <i
                        @click="unassignBook(book.id!, index)"
                        class="bi bi-trash mr-1 cursor-pointer rounded-[2rem] bg-white p-1 text-[2rem] hover:text-red-600"
                        :class="mode == 'unassign' ? 'flex' : 'hidden'"
                      ></i>
                    </div>
                  </div>
                  <div
                    :class="mode == 'assign' ? 'block' : 'hidden'"
                    class="absolute h-full w-full"
                    @click="clickBook(book.id!)"
                  ></div>
                </div>
                <!-- Card Content -->
                <div class="flex grow flex-col p-5">
                  <!-- Card body -->
                  <!-- Rating -->
                  <div class="flex flex-wrap items-center justify-between">
                    <!-- Rating -->
                    <div class="mr-2 flex items-center space-x-2">
                      <!-- Stars -->
                      <div class="flex space-x-1">
                        <button v-for="n in 3">
                          <svg
                            class="h-4 w-4 fill-current text-amber-500"
                            viewBox="0 0 16 16"
                          >
                            <path
                              d="M10 5.934L8 0 6 5.934H0l4.89 3.954L2.968 16 8 12.223 13.032 16 11.11 9.888 16 5.934z"
                            />
                          </svg>
                        </button>
                        <button v-for="n in 2">
                          <svg
                            class="h-4 w-4 fill-current text-slate-300"
                            viewBox="0 0 16 16"
                          >
                            <path
                              d="M10 5.934L8 0 6 5.934H0l4.89 3.954L2.968 16 8 12.223 13.032 16 11.11 9.888 16 5.934z"
                            />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                  <div class="grow">
                    <header class="mb-2">
                      <a href="#0">
                        <h3 class="mb-1 text-lg font-semibold text-slate-800">
                          {{ book.title }}
                        </h3>
                      </a>
                      <div class="text-sm">
                        {{ book.editions[0].authors[0].lastname }},
                        {{ book.editions[0].authors[0].name }}
                      </div>
                    </header>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <Pagination3
          class="mb-8 mt-8"
          :length="Math.ceil(total / pageSize)"
          :index="page"
          @selected="fetchPage($event)"
        ></Pagination3>
      </div>
      <div
        class="mt-4 text-center text-xl"
        v-if="total <= 0"
      >
        {{
          mode == 'assign'
            ? 'No hay libros disponibles por asignar'
            : 'Debe asignar libros primero'
        }}
      </div>
      <div :class="isLoading ? 'flex h-[90vh] w-[100%]' : 'hidden'">
        <div class="mx-auto my-auto">
          <ListLoader
            :loading="isLoading"
            :errorMessage="errorMessage"
            @try="getBooks()"
          ></ListLoader>
        </div>
      </div>
    </div>
  </PageLayout>
  <div v-if="!isLoading">
    <div class="flex flex-col justify-center"></div>
  </div>

  <DialogModal
    :modal-open="modalOpenDialog"
    :message="modalMessage"
    :type="modalType"
    @close-modal="modalOpenDialog = false"
  ></DialogModal>
</template>
<script setup lang="ts">
  import DialogModal from '../../common/ui/catalog/components/DialogModal.vue'
  import {
    AllBooksDTO,
    CategoryDTO,
    BooksResponse,
    CareerBooksResponse,
  } from './models'
  import { ref, onMounted, reactive } from 'vue'
  import domain from './domain'
  import { Environment, getStorageUrl } from '../../common/services/environment'
  import Button from '@/common/ui/components/Button.vue'
  import {
    toastError,
    toastShow,
    toastSuccess,
  } from '@/common/ui/services/toast.service'
  import ListLoader from '@/common/ui/components/ListLoader.vue'
  import BasePagination from '@/common/ui/components/BasePagination.vue'
  import router from '@/router'
  import Pagination2 from '../users/components/Pagination2.vue'
  import { useRoute } from 'vue-router'
  import Pagination3 from '@/common/ui/components/Pagination3.vue'
  import { FormBuilder } from '@/common/ire-forms'
  import InputSearch from '@/common/ui/components/InputSearch.vue'
  import PageLayout from '@/common/ui/components/layout/PageLayout.vue'
  import ImgAsset from '../../assets/file-earmark-pdf.svg'
  import { modalConfirmation } from '@/common/ui/services/modal.service'

  const modalMessage = ref<string>()
  const modalType = ref<number>(1)
  const allBooks = ref<CareerBooksResponse>()
  const books = ref<BooksResponse[]>([])
  const booksCatalog = ref<HTMLElement | null>(null)
  const name = ref<string>('Desconocido')
  const actualCareerId = ref<number>()
  const mode = ref<string>()
  const assignedBooks = ref<number[]>([])
  const search = ref<string>('')
  const dropdown = ref<string>('')
  const dropdownOptions = ref<CategoryDTO[]>([])
  const modalOpenDialog = ref<boolean>()
  const errorMessage = ref<string | undefined>(undefined)
  const isLoading = ref<boolean>(true)
  // const countBooks = ref<number>()
  const inputSearch = ref('')
  const selectAll = ref<HTMLElement | null>(null)

  const searchBar = FormBuilder.build2({
    fields: {
      searchBar: FormBuilder.textInput({
        required: false,
        placeholder: '🔍︎  Buscar',
      }),
    },
  })

  const route = useRoute()

  const actualPage = ref<number>(1)

  const page = ref<number>(0)
  const total = ref<number>(2)
  const pageSize = ref<number>(4)

  const fetchPage = (index: number) => {
    router.push({
      name: 'BooksCareers',
      query: {
        page: index,
      },
    })
    page.value = index
    // fetchCurrentPage()
    getBooks()
  }

  const onChangeInput = async (val: string) => {
    search.value = val
    getBooks()
  }

  const getCategories = () => {
    domain
      .getAllCategories()
      .then((result) => {
        dropdownOptions.value = result.data
      })
      .catch((error) => {
        toastError(error.message)
      })
      .finally()
  }

  const checkAll = (event: any) => {
    const checkboxes = booksCatalog.value!.querySelectorAll('#bookCheckbox')
    assignedBooks.value = []
    if (event.target.checked) {
      books.value.forEach((value) => {
        assignedBooks.value.push(value.id!)

        const card = booksCatalog.value?.querySelector(
          `.card${value.id}`
        ) as HTMLElement
        card.classList.add('shadow-indigo-300')
        card.classList.add('border-indigo-300')
      })
    } else {
      books.value.forEach((value) => {
        const card = booksCatalog.value?.querySelector(
          `.card${value.id}`
        ) as HTMLElement
        card.classList.remove('shadow-indigo-300')
        card.classList.remove('border-indigo-300')
      })
    }
    checkboxes.forEach((value) => {
      ;(value as any).checked = event.target.checked
    })
  }

  const unassignBook = async (bookId: number, index: number) => {
    const flag = await modalConfirmation({
      title: 'Desasignar libro',
      content: 'Esta accion es irreversible',
      type: 'warning',
    })

    if (!flag) return
    isLoading.value = true
    domain
      .unassignBooks(actualCareerId.value!, bookId)
      .then((result) => {
        toastSuccess('Se desasigno exitosamente')
        // openDialogModal('Se desasigno exitosamente', 1)
        books.value.splice(index, 1)
      })
      .catch((error) => {
        toastError(error.message)
      })
      .finally(() => {
        isLoading.value = false
      })
  }

  const getBooks = () => {
    isLoading.value = true
    if (mode.value == 'unassign') {
      isLoading.value = true
      domain
        .getBooks(actualCareerId.value!, page.value, search.value)
        .then((result) => {
          books.value = result.data.paginate.books
          page.value = result.data.paginate.page
          total.value = result.data.paginate.total
          pageSize.value = result.data.paginate.pageSize
        })
        .catch((error) => {
          toastError(error.message)
        })
        .finally(() => {
          isLoading.value = false
        })
    }
    if (mode.value == 'assign') {
      domain
        .getAllRejectedBooks(actualCareerId.value!, page.value)
        .then((result) => {
          books.value = result.data.books
          page.value = result.data.page
          total.value = result.data.total
          pageSize.value = result.data.pageSize
        })
        .catch((error) => {
          toastError(error.message)
        })
        .finally(() => {
          isLoading.value = false
        })
    }
  }

  const assignBook = (id: number, event: any) => {
    const checkBox = event.target
    const card = booksCatalog.value?.querySelector(`.card${id}`) as HTMLElement

    if (checkBox.checked) {
      card.classList.add('shadow-indigo-300')
      card.classList.add('border-indigo-300')
      assignedBooks.value.push(id)
    } else {
      card.classList.remove('shadow-indigo-300')
      card.classList.remove('border-indigo-300')
      const checkAll = selectAll.value as any
      checkAll.checked = false
      assignedBooks.value = assignedBooks.value.filter(
        (element) => element != id
      )
    }
  }

  const clickBook = (id: number) => {
    const checkBox = booksCatalog.value?.querySelector(
      `.myCheckbox${id}`
    ) as any
    const card = booksCatalog.value?.querySelector(`.card${id}`) as HTMLElement

    if (!checkBox.checked) {
      checkBox.checked = true
      card.classList.add('shadow-indigo-300')
      card.classList.add('border-indigo-300')
      assignedBooks.value.push(id)
    } else {
      checkBox.checked = false
      card.classList.remove('shadow-indigo-300')
      card.classList.remove('border-indigo-300')
      const checkAll = selectAll.value as any
      checkAll.checked = false
      assignedBooks.value = assignedBooks.value.filter(
        (element) => element != id
      )
    }
  }

  const sendAssignedBooks = () => {
    isLoading.value = true
    domain
      .assignBooks(actualCareerId.value!, { booksId: assignedBooks.value })
      .then((result) => {
        toastSuccess('Se asignaron exitosamente')
        assignedBooks.value.map((value) => {
          books.value = books.value.filter((book) => {
            return book.id != value
          })
        })
        assignedBooks.value = []
      })
      .catch((error) => {
        toastError(error.message)
      })
      .finally(() => {
        isLoading.value = false
      })
  }

  const fetch = () => {
    const idParam = router.currentRoute.value.params['careerId']
    if (typeof idParam !== 'string') {
      router.push({ name: 'Careers' })
      return
    }
    const id = parseInt(idParam)
    if (isNaN(id)) {
      router.push({ name: 'Careers' })
      return
    }

    actualCareerId.value = +idParam
    mode.value = `${route.query.mode!}`

    if (mode.value != 'unassign' && mode.value != 'assign') {
      router.push({ name: 'Careers' })
      return
    }
  }

  onMounted(() => {
    fetch()
    getBooks()
    getCategories()
  })
</script>
