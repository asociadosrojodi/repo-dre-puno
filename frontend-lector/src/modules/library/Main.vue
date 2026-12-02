<script setup lang="ts">
  import InputSearch from '@/common/ui/components/InputSearch.vue'
  import PageLayout from '@/common/ui/components/layout/PageLayout.vue'
  import ListLoader from '@/common/ui/components/ListLoader.vue'
  import Overlay from '@/common/ui/components/Overlay.vue'
  import { FormBuilder, Layouts } from '@/common/ire-forms'
  import { toastError } from '@/common/ui/services/toast.service'
  import router from '@/router'
  import { onMounted, ref, watch } from 'vue'
  import { useRoute } from 'vue-router'
  // import { CompleteBook } from '../book/models'
  import { BookDTO } from './models'
  import Item from '../book/pages/main/Item.vue'
  import domain from './domain'
  import ListItem from '../book/pages/main/ListItem.vue'

  const SEARCH_KEY = 'library_search'
  const CATEGORY_KEY = 'library_category'
  const ASSIGNED_KEY = 'library_assigned'
  const CAREER_KEY = 'library_career'
  const PAGE_KEY = 'library_page'
  const LIST_VIEW_KEY = 'library_list_view'
  const ChargeOnchanged = ref<boolean>(false)
  const filterFields = FormBuilder.build2({
    layout: Layouts.autoGrid,
    fields: {
      categories: FormBuilder.select({
        options: [],
        required: false,
        onValueChange(value) {
          if (!ChargeOnchanged.value) return
          if (value) {
            page.value = 0
            category.value = value.id
            assigned.value = value.isAssigned
            localStorage.setItem(CATEGORY_KEY, value.id)
            localStorage.setItem(ASSIGNED_KEY, value.isAssigned)
            bookList2.value = []
            booksLoading.value = true
            getBooks(
              page.value,
              search.value,
              category.value,
              assigned.value,
              career.value
            )
          }
        },
      }),
      careers: FormBuilder.select({
        options: [],
        required: false,
        onValueChange(value) {
          if (!ChargeOnchanged.value) return
          if (value !== undefined) {
            page.value = 0
            career.value = value
            localStorage.setItem(CAREER_KEY, value)
            bookList2.value = []
            booksLoading.value = true
            getBooks(
              page.value,
              search.value,
              category.value,
              assigned.value,
              career.value
            )
          }
        },
      }),
    },
  })

  const loading = ref<boolean>(true)
  const optionsLoading = ref<boolean>(true)
  const loadingMore = ref<boolean>(true)
  const isListView = ref<boolean>(true)
  const booksLoading = ref<boolean>(false)

  const onChangeInput = async (val: string) => {
    search.value = val
    localStorage.setItem(SEARCH_KEY, val)
    page.value = 0
    bookList2.value = []
    booksLoading.value = true
    localStorage.setItem(PAGE_KEY, '0')
    getBooks(
      page.value,
      search.value,
      category.value,
      assigned.value,
      career.value
    )
  }

  const errorMessage = ref<string>()
  const route = useRoute()

  const goTo = (book: BookDTO) => {
    let query = {}
    if (book.isAssigned)
      query = {
        isAssigned: true,
      }
    const url = router.resolve({
      name: 'Book',
      params: { bookId: book.id },
      query,
    }).href
    window.open(url, '_blank')
  }

  const bookList2 = ref<{ show: boolean; book: BookDTO }[]>([])
  const page = ref(0)
  const pageSize = ref(0)
  const total = ref(0)
  const search = ref('')
  const category = ref<number>()
  const assigned = ref<boolean>()
  const career = ref<number>()

  const getBooks = (
    pageIndex: number,
    searchString?: string,
    categoryId?: number,
    isAssigned?: boolean,
    careerId?: number
  ) => {
    const searchValue =
      searchString !== undefined && searchString.length > 0
        ? searchString
        : undefined

    let categoryValue = undefined
    let isAssignedValue = undefined
    let topRatingValue = undefined
    if (categoryId && categoryId >= 0) {
      categoryValue = categoryId
      isAssignedValue = isAssigned
    }

    if (categoryId && categoryId == -2) {
      topRatingValue = true
    }

    const careerValue = careerId != -1 ? careerId : undefined

    router.push({
      path: '/library',
      query: {
        search: searchValue,
        category: categoryValue,
        isAssigned:
          isAssignedValue != undefined ? `${isAssignedValue}` : undefined,
        career: careerValue,
      },
    })

    loading.value = true
    loadingMore.value = true
    errorMessage.value = undefined
    domain
      .getAllBooks(
        pageIndex,
        searchValue,
        categoryValue,
        isAssignedValue,
        careerValue,
        topRatingValue,
        isListView.value
      )
      .then((result) => {
        bookList2.value = bookList2.value.concat(
          result.data.books.map((value) => ({
            show: false,
            book: value,
          }))
        )
        page.value = result.data.page
        pageSize.value = result.data.pageSize
        total.value = result.data.total
      })
      .catch((error) => {
        errorMessage.value = error.message
      })
      .finally(() => {
        loading.value = false
        booksLoading.value = false
        loadingMore.value = false
      })
  }

  const updateSelectOptions = () => {
    optionsLoading.value = true
    domain
      .getSelectOptions()
      .then((value) => {
        value.data.categories.splice(0, 0, {
          id: -2,
          name: 'Mas valorados',
          isAssigned: false,
        })
        value.data.categories.splice(0, 0, {
          id: -1,
          name: 'Todas las categorias',
          isAssigned: false,
        })
        const categoryOptions = value.data.categories.map((value) => {
          return {
            label: value.name,
            value: { id: value.id, isAssigned: value.isAssigned },
          }
        })

        filterFields.fields.categories.updateOptions({
          options: categoryOptions,
        })
        value.data.careers.splice(0, 0, {
          name: 'Todas las carreras',
          id: -1,
        })

        const careerOptions = value.data.careers.map((value) => {
          return { label: value.name, value: value.id }
        })

        filterFields.fields.careers.updateOptions({ options: careerOptions })
        const savedCareer = localStorage.getItem(CAREER_KEY)
        if (savedCareer !== null) {
          const careerValue = value.data.careers.find(
            (car) => car.id === Number(savedCareer)
          )
          if (careerValue) {
            filterFields.fields.careers.setValue(careerValue.id)
          }
        }
        const savedCategory = localStorage.getItem(CATEGORY_KEY)
        if (savedCategory !== null) {
          const categoryOption = categoryOptions.find(
            (opt) =>
              opt.value.id === Number(savedCategory) &&
              opt.value.isAssigned ===
                (isNaN(Number(assigned.value))
                  ? false
                  : assigned.value ?? false)
          )
          if (categoryOption) {
            filterFields.fields.categories.setValue(categoryOption.value)
          }
        }
      })
      .catch((error) => {
        toastError(error.message)
      })
      .finally(() => {
        optionsLoading.value = false
        ChargeOnchanged.value = true
      })
  }

  const loadMore = () => {
    page.value++
    localStorage.setItem(PAGE_KEY, page.value.toString())
    getBooks(
      page.value,
      search.value,
      category.value,
      assigned.value,
      career.value
    )
  }

  const chargueViewType = () => {
    const viewType = localStorage.getItem(LIST_VIEW_KEY)
    if (viewType) {
      isListView.value = viewType === 'list'
    }
  }

  const changeViewType = (type: 'list' | 'grid') => {
    isListView.value = type === 'list'
    localStorage.setItem(LIST_VIEW_KEY, type)
    localStorage.removeItem(PAGE_KEY)
    bookList2.value = []
    booksLoading.value = true
    getBooks(
      page.value,
      search.value,
      category.value,
      assigned.value,
      career.value
    )
  }

  onMounted(() => {
    const savedSearch = localStorage.getItem(SEARCH_KEY)
    const savedCategory = localStorage.getItem(CATEGORY_KEY)
    const savedAssigned = localStorage.getItem(ASSIGNED_KEY)
    const savedCareer = localStorage.getItem(CAREER_KEY)
    const savedPage = Number(localStorage.getItem(PAGE_KEY)) || 0
    const savedListView = localStorage.getItem(LIST_VIEW_KEY)

    if (savedSearch !== null) search.value = savedSearch
    if (savedCategory !== null) category.value = Number(savedCategory)
    if (savedAssigned !== null) assigned.value = savedAssigned === 'true'
    if (savedCareer !== null) career.value = Number(savedCareer)
    if (savedListView !== null) isListView.value = savedListView === 'list'

    for (var i = 0; i <= savedPage; i++) {
      page.value = i
      getBooks(
        page.value,
        search.value,
        category.value,
        assigned.value,
        career.value
      )
    }
    chargueViewType()
    updateSelectOptions()
  })

  //watch para category y career
  watch(
    () => filterFields.fields.categories.value,
    (newValue) => {
      if (newValue) {
        localStorage.setItem(PAGE_KEY, '0')
      }
    }
  )

  watch(
    () => filterFields.fields.careers.value,
    (newValue) => {
      if (newValue) {
        localStorage.setItem(PAGE_KEY, '0')
      }
    }
  )
</script>
<style>
  .segmented-button-container {
    height: 39.6px;
    margin-left: 1rem;
  }
</style>

<template>
  <PageLayout
    :center="true"
    :border="false"
    translate="no"
  >
    <template #title>
      <div
        :class="optionsLoading && loading ? 'opacity-0' : 'opacity-100'"
        class="mx-auto w-[70vw] text-center font-dm-sans text-[#344563] transition-all duration-300"
      >
        <div class="mb-4 text-2xl font-bold leading-8">Biblioteca Virtual</div>
        <div class="mb-8 text-sm font-normal leading-5">
          Aquí encontrarás todos los libros asignados a tu biblioteca virtual,
          puedes realizar la<br />búsqueda por el nombre del libro o filtrar por
          categoría.
        </div>
        <div class="flex flex-col lg:flex-row">
          <div class="flex-1 text-sm font-normal text-[#344563] lg:mr-4">
            <InputSearch
              :debounced="400"
              :input="search"
              :placeholder="'Busca tu libro por título, ISBN o autor'"
              @change="onChangeInput($event)"
            />
          </div>
          <div class="flex-[2] text-sm font-normal text-[#344563]">
            <ire-form :controller="filterFields"></ire-form>
          </div>
          <div class="flex text-sm font-normal text-[#344563]">
            <div class="flex h-full items-center justify-end">
              <div
                class="segmented-button-container inline-flex rounded-md bg-[#f3f4f6] shadow-sm"
              >
                <button
                  type="button"
                  class="rounded-l-md px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 focus:z-10 focus:outline-none"
                  :class="{ 'border border-gray-300 bg-white': isListView }"
                  aria-label="Vista de lista"
                  @click="changeViewType('list')"
                >
                  <i class="bi bi-list-ul text-lg"></i>
                </button>
                <button
                  type="button"
                  class="rounded-r-md px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 focus:z-10 focus:outline-none"
                  :class="{ 'border border-gray-300 bg-white': !isListView }"
                  aria-label="Vista de tarjetas"
                  @click="changeViewType('grid')"
                >
                  <i class="bi bi-grid-3x3-gap text-lg"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>

    <div
      v-if="!booksLoading"
      :class="optionsLoading && loading ? 'opacity-0' : 'opacity-100'"
      class="font-dm-sans transition-all duration-300"
    >
      <div class="mb-8 text-sm font-bold leading-4 text-[#344563]">
        Mostrando
        {{ bookList2.length }}
        de {{ total }}
        {{ bookList2.length == 1 ? 'libro' : 'libros' }}
      </div>
      <div
        v-if="isListView"
        class="list-view"
      >
        <ListItem
          class="justify-self-center sm:justify-self-stretch"
          :books="bookList2.map((item) => item.book)"
        ></ListItem>
      </div>
      <div
        class="auto-grid"
        v-else
      >
        <Item
          v-for="({ book, show }, index) in bookList2"
          class="justify-self-center sm:justify-self-stretch"
          :key="book.id"
          :show="show"
          :book="book"
          @click="goTo(book)"
        ></Item>
      </div>
      <div
        @click="loadMore()"
        v-if="bookList2.length != total"
        class="mx-auto mt-10 w-fit cursor-pointer text-center text-sm font-bold leading-4 text-[#344563] hover:text-selected-color"
      >
        <div v-if="!loadingMore">
          Cargar más libros <i class="bi bi-arrow-clockwise text-lg"></i>
        </div>
        <div
          v-else
          class="text-selected-color"
        >
          <ListLoader
            :loading="loadingMore"
            :errorMessage="errorMessage"
            @try="getBooks(0)"
          ></ListLoader>
        </div>
      </div>
    </div>

    <ListLoader
      :loading="booksLoading"
      :errorMessage="errorMessage"
      @try="getBooks(0)"
    ></ListLoader>
  </PageLayout>

  <Overlay
    :loader="loading && optionsLoading"
    title=" Cargando "
  />
</template>
