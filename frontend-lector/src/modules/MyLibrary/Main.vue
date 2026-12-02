<script setup lang="ts">
  import { getStorageUrlExternal } from '@/common/services/environment'
  import PageLayout from '@/common/ui/components/layout/PageLayout.vue'
  import ListLoader from '@/common/ui/components/ListLoader.vue'
  import Overlay from '@/common/ui/components/Overlay.vue'
  import Tooltip from '@/common/ui/components/Tooltip.vue'
  import router from '@/router'
  import { onMounted, ref, computed } from 'vue'
  import domain from './domain'
  // import BookDomain from '../book/domain'
  // import { CompleteBook } from '../book/models'
  import { BookDTO } from './models'
  import { User } from '@/common/store/models'
  import store from '@/common/store'
  import bookDomain from '../../modules/book/domain'
  import { toastError } from '@/common/ui/services/toast.service'

  const loading = ref<boolean>(true)
  const errorMessage = ref<string>()
  const bookList2 = ref<{ show: boolean; book: BookDTO }[]>([])
  const page = ref(0)
  const pageSize = ref(0)
  const total = ref(0)
  const optionsLoading = ref<boolean>(true)

  const user = computed<User>(() => store.getters['getUser'])

  const goTo2 = (book: BookDTO) => {
    let query = {}
    if (book.isAssigned)
      query = {
        isAssigned: true,
      }
    router.push({ name: 'Book', params: { bookId: book.id }, query })
  }

  const imageNotFounnd = (event: Event) => {
    const img = event.target as HTMLImageElement
    img.src = 'src/assets/book.svg'
    img.parentElement?.classList.add('h-[23.86rem]')
    img.classList.add(
      'absolute',
      'top-[50%]',
      'left-[50%]',
      'translate-x-[-50%]',
      'translate-y-[-50%]',
      'h-[6rem]',
      'w-[6rem]'
    )
  }

  const getBooks = (pageIndex: number, loader?: boolean) => {
    if (loader) loading.value = true
    bookList2.value = []
    optionsLoading.value = true
    errorMessage.value = undefined
    domain
      .getFavoriteBooks(pageIndex)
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
        optionsLoading.value = false
      })
  }

  const loadMore = () => {
    page.value++
    getBooks(page.value, false)
  }

  const goTo = (url: string) => {
    router.push(url)
  }

  const removeItem = (clickEvent: Event, index: number) => {
    clickEvent.stopPropagation()
    clickEvent.preventDefault()
    const book = bookList2.value[index]
    bookDomain
      .handleFavorite(
        {
          bookId: book.book.id,
          isAssigned: book.book.isAssigned,
        },
        true // remove
      )
      .then(() => {
        getBooks(0)
      })
      .catch(() => {
        toastError('Ocurrió un error inesperado')
      })
  }

  onMounted(() => {
    getBooks(0)
  })
</script>
<template>
  <PageLayout
    :border="false"
    translate="no"
  >
    <template #title>
      <div
        :class="loading ? 'opacity-0' : 'opacity-100'"
        class="font-dm-sans text-2xl font-normal text-[#344563] transition-all duration-300"
      >
        Hola, <label class="font-semibold">{{ user.name }}!</label>
      </div>
    </template>

    <div
      :class="loading ? 'opacity-0' : 'opacity-100'"
      class="transition-all duration-300"
    >
      <div class="flex flex-col font-dm-sans">
        <div class="ml-2 mb-8 text-[#344563]">
          <div class="text-base font-bold">Mi biblioteca</div>
          <div class="flex flex-row">
            <div class="flex-1 text-sm font-normal text-[#6B778C]">
              Aquí se listan los últimos libros agregados a tu biblioteca
            </div>
          </div>
        </div>
        <div class="auto-grid2">
          <div
            :class="
              book.lastEdition.front !== null
                ? 'justify-self-center sm:justify-self-stretch'
                : 'justify-self-stretch'
            "
            v-for="({ book, show }, index) in bookList2"
          >
            <Tooltip
              class=""
              position="bottom"
              size="md"
            >
              <template #content>
                <div
                  @click="goTo2(book)"
                  class="group relative z-10 mx-auto min-w-[9rem] max-w-[18rem] cursor-pointer rounded-lg border bg-white shadow-lg shadow-zinc-400 hover:scale-125"
                >
                  <img
                    @error="imageNotFounnd($event)"
                    v-if="book.lastEdition.front !== null"
                    class="aspect-[3/4] rounded-lg object-cover"
                    :src="getStorageUrlExternal(book.lastEdition.front,book.isAssigned)!"
                    :alt="book.title"
                  />
                  <div
                    v-else
                    class="flex aspect-[3/4] items-center justify-center rounded-lg bg-white"
                  >
                    <i class="bi bi-book text-[6rem] text-selected-color"></i>
                  </div>
                  <div class="absolute top-0 right-0 hidden group-hover:block">
                    <button
                      class="m-1 h-12 w-12 rounded-full hover:bg-slate-200"
                      @click="removeItem($event, index)"
                    >
                      <i class="bi bi-trash text-xl text-red-500"></i>
                    </button>
                  </div>
                </div>
              </template>
              <div class="font-dm-sans text-sm text-[#344563]">
                {{ book.title }}
              </div>
            </Tooltip>
            <!-- <div
              @click="goTo('books/book/' + book.id)"
              class="relative z-10 min-w-[9rem] max-w-[18rem] cursor-pointer rounded-lg border shadow-lg shadow-zinc-400"
            >
              <img
                v-if="book.editions[0].front !== null"
                class="aspect-[3/4] rounded-lg object-cover"
                :src="getStorageUrl(book.editions[0].front)!"
                :alt="book.title"
              />
              <div
                v-else
                class="flex aspect-[3/4] items-center justify-center rounded-lg bg-white"
              >
                <i class="bi bi-book text-[6rem] text-selected-color"></i>
              </div>
            </div> -->
            <div
              class="-z-10 ml-[-5rem] mt-[-1rem] before:absolute before:block before:h-[3rem] before:w-[120%] before:bg-[#E1D7BC]"
            ></div>
            <div
              class="-z-10 mt-[-1rem] ml-[-5rem] mb-10 after:absolute after:block after:h-[2rem] after:w-[120%] after:bg-[#DBC690]"
            ></div>
          </div>
        </div>
        <div
          v-if="bookList2.length != total"
          @click="loadMore()"
          class="mx-auto mt-10 w-fit cursor-pointer text-center text-sm font-bold leading-4 text-[#344563] hover:text-selected-color"
        >
          <div v-if="!optionsLoading">
            Cargar más libros <i class="bi bi-arrow-clockwise text-lg"></i>
          </div>
          <div
            v-else
            class="text-selected-color"
          >
            <ListLoader
              :loading="optionsLoading"
              :errorMessage="errorMessage"
              @try="getBooks(0)"
            ></ListLoader>
          </div>
        </div>
      </div>
    </div>
  </PageLayout>
  <Overlay
    :loader="loading"
    title=" Cargando "
  />
</template>
