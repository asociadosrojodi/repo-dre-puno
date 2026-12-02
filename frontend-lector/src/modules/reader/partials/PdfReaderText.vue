<template>
  <LoadingLayer
    ref="el"
    class="relative flex h-full w-full flex-col overflow-x-hidden m-auto"
    style="--bar-h: 48px"
    :loading="hasCurrentPageContent"
  >
    <TopBar
      v-if="!loading"
      :printable="false"
      style="height: var(--bar-h)"
      :isPortrait="isPortrait"
      :content="content"
      :speechTextAvailable="false"
      :bookmarksAreEnabled="false"
      @fullscreen="toggleFullScreen"
      @search="onSearchPanelClick"
      @user-annotations="null"
      @add-bookmark="null"
      @add-comment="null"
      @speech="null"
      @print="null"
      @quotes="null"
    >
      <template #title> {{ title }}</template>
    </TopBar>

    <div class="flex justify-center bg-slate-500 py-4">
      <div class="w-[85%] rounded-lg bg-white p-4 shadow">
        <div class="flex w-full gap-4">
          <NotFoundBook 
            v-if="emptyText"
            title="No hay contenido disponible en modo texto para este libro."
            note="No se ha encontrado contenido en esta página. Puede que la página no tenga texto o que haya ocurrido un error al cargar el contenido."
          />
          <template v-else>
            <div class="flex-grow flex-1">
              <h1 class="text-xl font-semibold">Página {{ currentPage }}</h1>
                <div
                v-html="currentPageContent.one"
                class="mt-4 h-[calc(100vh-17rem)] overflow-y-auto content-text-book"
              ></div>
            </div>
            <div class="flex-grow flex-1">
              <h1 class="text-xl font-semibold">Página {{ currentPage + 1 }}</h1>
                <div
                v-html="currentPageContent.two"
                class="mt-4 h-[calc(100vh-17rem)] overflow-y-auto  content-text-book"
              ></div>
            </div>
          </template>
        </div>
      </div>
    </div>
    <BottomBar
      class="w-[90%] m-auto"
      style="height: var(--bar-h)"
      :isPortrait="isPortrait"
      :currentPages="currentPages"
      :totalPages="totalPagesText"
      @back="onPrevPage"
      @next="onNextPage"
      @range-change="onRangeChange($event)"
      @show-page-selection="showPageSelection = true"
    ></BottomBar>
  </LoadingLayer>
</template>
<script setup lang="ts">
  import LoadingLayer from '@/common/ui/pdf-reader/components/LoadingLayer.vue'
  import { PdfReaderContent } from '@/common/ui/pdf-reader/content'
  import TopBar from '@/common/ui/pdf-reader/partials/TopBar.vue'
  import { computed, onMounted, ref, toRaw } from 'vue'
  import domain from '../domain'
  import { useRoute } from 'vue-router'
  import router from '@/router'
  import CryptoService from '@/common/services/crypto'
  import store from '@/common/store'
  import * as CryptoJS from 'crypto-js'
  import { BookPageText } from '../model'
  import { PageCouple } from '@/common/ui/pdf-reader/page-couple'
  import BottomBar from '@/common/ui/pdf-reader/partials/BottomBar.vue'
  import { PdfPage } from '@/common/ui/pdf-reader/pdfjs/pdf-page'
  import NotFoundBook from './NotFoundBook.vue'
  const route = useRoute()

  const title = ref('')
  const loading = ref(true)
  let editionId = 0
  let isAssigned = false
  let totalPages = 0
  let firstTime = true
  const currentPages = ref<PageCouple>()

  const showPageSelection = ref(false)

  const partSize = 2
  const printable = ref<boolean>(false)

  const isPortrait = ref(false)
  const dataController = ref<PdfReaderContent>()
  const playerText = ref('')
  const content = computed(() => toRaw(dataController!.value!))

  const speechTextAvailable = computed(() => playerText.value.length > 0)
  const el = ref<InstanceType<typeof LoadingLayer>>()

  const annotationsPanelIsOpen = ref(false)
  const addCommentPanelIsOpen = ref(false)
  const searchPanelIsOpen = ref(false)
  const playerIsOpen = ref(false)

  const pdftextModeContend = ref<BookPageText[]>([])
  const currentPage = ref(1) // Página actual

  const emptyText = ref(false)

  const totalPagesText = computed(() => pdftextModeContend.value.length)
  const currentPageContent = computed<{
    one : string,
    two : string
  }>(() => {

    let page1 =
      pdftextModeContend.value[currentPage.value - 1]?.formattedContent ||
      'No hay contenido en esta página.'
    let page2 =
      pdftextModeContend.value[currentPage.value]?.formattedContent ||
      'No hay contenido en esta página.'
    return {
      one:  page1,
      two: page2
    }
  })
  const hasCurrentPageContent = computed(() => {
    const has = !pdftextModeContend.value[currentPage.value - 1]?.formattedContent
    return has
  })

  const getBookInfo = async () => {
    const { data } = await domain.getInitBookData(editionId, isAssigned)

    printable.value = data.isPrintable
    title.value = data.title
    totalPages = data.numberOfPages

    dataController.value = await PdfReaderContent.initEmpty({
      totalPages,
      partSize,
    })
  }

  const toggleFullScreen = () => {
    if (!document.fullscreenElement) {
      el.value?.$el.requestFullscreen()
      // isFullscreen.value = true
    } else {
      document.exitFullscreen()
      // isFullscreen.value = false
    }
  }
  const onSearchPanelClick = () => {
    annotationsPanelIsOpen.value = false
    addCommentPanelIsOpen.value = false
    searchPanelIsOpen.value = !searchPanelIsOpen.value
    if (searchPanelIsOpen.value) {
      stopVoiceSpeech()
    }
  }
  const stopVoiceSpeech = () => {
    playerIsOpen.value = false
  }
  function onPrevPage() {
    if (currentPage.value <= 1) return
    if (isPortrait.value) {
      currentPage.value--
    } else {
      currentPage.value -= currentPage.value > 2 ? 2 : 1
    }
    setcurrentPages()
  }
  function onNextPage() {
    const totalPages = totalPagesText.value
    if (isPortrait.value) {
      if (currentPage.value >= totalPages) return
      currentPage.value++
    } else {
      if (currentPage.value + 2 <= totalPages - 1) {
        currentPage.value += 2
      }
    }
    setcurrentPages()
  }
  const onRangeChange = (value: number) => {
    currentPage.value = value
    setcurrentPages()
  }

  const setcurrentPages = async () => {
    const pdfReaderContent = toRaw(content.value)

    let pageNum1: number | null = null
    let pageNum2: number | null = null
    let pdfPage1: PdfPage | null = null
    let pdfPage2: PdfPage | null = null

    pageNum1 = currentPage.value
    pdfPage1 = await pdfReaderContent.getPage(pageNum1)

    if (!isPortrait && pageNum1 < pdfReaderContent.totalPages) {
      pageNum2 = currentPage.value + 1
      pdfPage2 = (await pdfReaderContent.getPage(pageNum2))!
    } else {
      pdfPage2 = null
    }

    const pageCouple = PageCouple.build({
      first: { pageNum: pageNum1, pdfPage: pdfPage1! },
      second:
        pageNum2 && pdfPage2 ? { pageNum: pageNum2, pdfPage: pdfPage2 } : null,
    })
    currentPages.value = pageCouple
  }
  onMounted(async () => {
    var token = route.query['token']
    if (!token) return router.push('/')
    token = token.toString()

    // Decrypt token
    const jsonData = CryptoService.decrypt(
      CryptoJS.enc.Base64.parse(token),
      store.state.token!
    ).toString(CryptoJS.enc.Utf8)
    const data: {
      editionId: number
      isAssigned: boolean
    } = JSON.parse(jsonData)
    editionId = data.editionId
    isAssigned = data.isAssigned

    await getBookInfo().finally(() => {
      loading.value = false
    })
    const bookData = await domain
      .getAllTextOfBook({
        editionId: editionId,
        isAssigned,
      })
      .finally(() => {
        loading.value = false
      })
      
    if (bookData.data.length === 0) {
      emptyText.value = true
      pdftextModeContend.value = [
        {
          pageIndex: 2,
          formattedContent:"empty",
        },
        {
          pageIndex: 3,
          formattedContent: "empty",
        }

      ]
    } else {
      emptyText.value = false
      const pages = bookData.data
      pdftextModeContend.value = pages
    }
    // await getAllBookmarks()
    // await getText()
    // await setVisitedBook()
    await setcurrentPages()
    firstTime = false
  })
</script>
