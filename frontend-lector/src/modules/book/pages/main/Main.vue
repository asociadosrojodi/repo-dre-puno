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

    <!-- <ire-form :controller="form"></ire-form> -->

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
            <div
              class="cursor-pointer text-sm font-bold hover:text-selected-color"
              @click="goTo('/library')"
            >
              Ver más
            </div>
          </div>
        </div>
        <div class="flex gap-4 overflow-auto">
          <Item2
            v-for="({ book, show }, index) in topFavoritesBooks"
            :key="book.id"
            :show="show"
            :book="book"
            @click="goToBook(book)"
          ></Item2>
        </div>
        <div
          v-if="topFavoritesBooks.length === 0"
          class="mx-auto text-sm font-normal text-[#344563]"
        >
          Aún no has agregado libros a tu biblioteca
        </div>
      </div>

      <div class="mt-16 flex flex-col font-dm-sans">
        <div class="ml-2 mb-8 text-[#344563]">
          <div class="text-base font-bold">Leídos ultimamente</div>
          <div class="flex flex-row">
            <div class="flex-1 text-sm font-normal text-[#6B778C]">
              Aquí se listan los últimos 5 libros que has leído
            </div>
            <div
              @click="goTo('/mylibrary')"
              class="cursor-pointer text-sm font-bold hover:text-selected-color"
            >
              Ver más
            </div>
          </div>
        </div>
        <div class="flex gap-4 overflow-auto">
          <!-- {{ JSON.stringify(lastReadBooks) }}
          <div v-for="book in lastReadBooks">
            {{ JSON.stringify(book) }}
          </div> -->
          <Item2
            v-for="book in lastReadBooks"
            :key="book.id"
            :book="book"
            @click="goToBook(book)"
          ></Item2>
        </div>
        <div
          v-if="lastReadBooks.length === 0"
          class="mx-auto text-sm font-normal text-[#344563]"
        >
          Aún no has leído libros
        </div>
      </div>
    </div>
    <div v-if="errorMessage">
      {{ errorMessage }}
      <Button @click="getData"> Intentar otra vez </Button>
    </div>
  </PageLayout>
  <Overlay
    :loader="loading"
    title=" Cargando "
  />
</template>

<script setup lang="ts">
  import { onMounted, ref, computed } from 'vue'
  import domain from '../../domain'
  import { BookDTO } from '../../models'
  import router from '@/router'
  import { useRoute } from 'vue-router'
  import PageLayout from '@/common/ui/components/layout/PageLayout.vue'
  import Overlay from '@/common/ui/components/Overlay.vue'
  import Item2 from './Item2.vue'
  import { User } from '@/common/store/models'
  import store from '@/common/store'
  import Button from '@/common/ui/components/Button.vue'
  import { FormBuilder } from '@/common/ire-forms'

  // const form = FormBuilder.build2({
  //   fields: {
  //     mimeTypes: FormBuilder.multipleSelect({
  //       label: 'Tipos de archivo',
  //       options: [
  //         {
  //           verboseName: 'PDF',
  //           mimeType: 'application/pdf',
  //         },
  //         {
  //           verboseName: 'Word',
  //           mimeType: 'application/msword',
  //         },
  //       ].map((m) => ({
  //         // textValue: m.verboseName,
  //         value: m.mimeType,
  //       })),
  //     }),
  //   },
  // })

  // form.fields.mimeTypes.selectedValues

  const errorMessage = ref<string>()
  const loading = ref<boolean>(true)
  const topFavoritesBooks = ref<{ show: boolean; book: BookDTO }[]>([])
  const lastReadBooks = ref<BookDTO[]>([])
  const user = computed<User>(() => store.getters['getUser'])

  onMounted(() => {
    getData()
  })

  const getData = async () => {
    loading.value = true
    errorMessage.value = undefined
    try {
      const result1 = await domain.getTopFavorites()
      topFavoritesBooks.value = result1.data.map((value) => ({
        show: false,
        book: value,
      }))
      const result2 = await domain.getLastRead()
      lastReadBooks.value = result2.data.lastRead
    } catch (e) {
      errorMessage.value = `${e}`
    }
    loading.value = false
  }

  const goTo = (url: string) => {
    window.scrollTo(0, 0)
    router.push(url)
  }

  const goToBook = (book: BookDTO) => {
    let query = {}
    if (book.isAssigned)
      query = {
        isAssigned: true,
      }
    router.push({ name: 'Book', params: { bookId: book.id }, query })
  }
</script>
