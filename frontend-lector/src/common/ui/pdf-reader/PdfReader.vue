<script setup lang="ts">
  import { computed, onMounted, onUnmounted, ref, toRaw, watch } from 'vue'
  import './styles.css'
  import BottomBar from './partials/BottomBar.vue'
  import TopBar from './partials/TopBar.vue'
  import { SearchResult } from './pdfjs/search'
  import Document from './partials/Document.vue'
  import {
    PdfReaderBookmark,
    PdfReaderComment,
    PdfReaderCommentSet,
    PdfReaderQuote,
  } from './models'
  import SearchPanel from './partials/panels/SearchPanel.vue'
  import UserAnnotationsPanel from './partials/panels/UserAnnotationsPanel.vue'
  import AddCommentPanel from './partials/panels/AddCommentPanel.vue'
  import Player from './partials/Player.vue'
  import Zoom from './partials/Zoom.vue'
  import PageBookmark from './partials/modals/PageBookmark.vue'
  import Quotes from './partials/modals/Quotes.vue'
  import Print from './partials/modals/Print.vue'
  import { PdfReaderContent } from './content'
  import { PageCouple } from './page-couple'
  import { PdfReaderSpeechSynthesizer } from './core/synth'
  import LoadingLayer from './components/LoadingLayer.vue'
  import PageSelectionModal from './partials/modals/PageSelectionModal.vue'
 
  // Props
  const props = defineProps<{
    printable?: boolean
    content: PdfReaderContent
    title?: string
    bookmarks: PdfReaderBookmark[] | null
    comments: PdfReaderCommentSet[] | null
    currentPageComments: PdfReaderComment[] | null
    quotes: PdfReaderQuote[] | null
    editionId?: number
    speechSynthesizer?: PdfReaderSpeechSynthesizer
    printFunction: Function
    // textContent?: PageContent[]
  }>()

  // Emit
  const emit = defineEmits<{
    (e: 'userAnnotationsOpen'): void
    (e: 'setBookmark', args: { pageNum: number }): void
    (e: 'addCommentOpen', args: { pageNum: number }): void
    (e: 'removeComment', args: { commentId: number }): void
    (e: 'addComment', args: { pageNum: number; content: string }): void
    (e: 'pageNumChange', pageNum: number): void
    (e: 'removeBookmark', args: { bookmarkId: number }): void
    (e: 'removePageComments', params: { pageNum: number }): void
    (e: 'quotesOpen'): void
    (e: 'firstRendering'): void
    (e: 'pageNumberSelection', event: { pageNumber: number }): void
    (e: 'changeMode', selectedOption: string): void
  }>()

  // Refs
  const content = computed(() => toRaw(props.content))
  const pageNum = ref(1)
  const scale = ref(1)
  const currentPages = ref<PageCouple>()
  const searchQuery = ref('')
  const searchResult = ref<SearchResult>()
  const loading = ref(true)
  const el = ref<InstanceType<typeof LoadingLayer>>()

  const searchPanelIsOpen = ref(false)
  const annotationsPanelIsOpen = ref(false)
  const addCommentPanelIsOpen = ref(false)
  const playerIsOpen = ref(false)
  const playerText = ref('')
  const newBookmarkIsOpen = ref(false)
  const showQuotes = ref(false)
  const showPrint = ref(false)
  const showPageSelection = ref(false)

  // const isFullscreen = ref(false)
  const isPortrait = ref(false)

  // const downloadCounter = ref(1)

  // Computed
  const speechTextAvailable = computed(() => playerText.value.length > 0)

  // Watch
  watch(pageNum, (value) => {
    stopVoiceSpeech()
    emit('pageNumChange', value)
  })
  watch(
    () => props.speechSynthesizer,
    (value) => {
      if (value) updateSpeechText()
    }
  )
  // watch(
  //   () => props.printable,
  //   (value) => {
  //     console.log(value)
  //   } 
  // )

  // Hooks
  onMounted(() => {
    window.addEventListener('wheel', onWheel, { passive: false })
    document.addEventListener('selectionchange', updateSpeechText)
    document.addEventListener('visibilitychange', onVisibilityChange)

    // https://stackoverflow.com/a/11183333
    document.addEventListener('touchmove', onTouchmove)
    document.addEventListener('touchstart', onTouchstart)
    document.addEventListener('touchend', onTouchend)
    document.addEventListener('keydown', onKeyDown)
    emit('pageNumChange', pageNum.value)
  })

  onUnmounted(() => {
    window.removeEventListener('wheel', onWheel)
    document.removeEventListener('selectionchange', updateSpeechText)

    document.removeEventListener('touchmove', onTouchmove)
    document.removeEventListener('touchstart', onTouchstart)
    document.removeEventListener('touchend', onTouchend)
    document.removeEventListener('keydown', onKeyDown)
  })

  // Events
  let scaling = false
  let lastDistance = 0

  const onTouchstart = (ev: TouchEvent) => {
    if (ev.touches.length === 2) {
      scaling = true
    }
  }

  const onTouchend = (ev: TouchEvent) => {
    if (scaling) {
      scaling = false
      lastDistance = 0
    }
  }

  const onTouchmove = (ev: TouchEvent) => {
    ev.preventDefault()
    const distance = Math.hypot(
      ev.touches[0].pageX - ev.touches[1].pageX,
      ev.touches[0].pageY - ev.touches[1].pageY
    )
    lastDistance = distance
  }

  const onKeyDown = (ev: KeyboardEvent) => {
    if (ev.key === 'ArrowRight') {
      onNextPage()
    } else if (ev.key === 'ArrowLeft') {
      onPrevPage()
    }
  }

  const onVisibilityChange = (event: Event) => {
    if (document.visibilityState === 'hidden') {
      stopVoiceSpeech()
    } else {
      // The user has came back to the tab
    }
  }

  const onOrientationChange = (event: { isPortrait: boolean }) => {
    isPortrait.value = event.isPortrait
  }

  const onPaginationChange = (event: { pageCouple: PageCouple }) => {
    currentPages.value = event.pageCouple
    updateSpeechText()
  }

  const stopVoiceSpeech = () => {
    playerIsOpen.value = false
  }

  const updateSpeechText = async () => {
    // Reset
    playerText.value = ''

    // Check if there is available text
    if (!props.speechSynthesizer) return
    if (!currentPages.value) return
    // Prevents error on development
    if (!currentPages.value.first.pdfPage) return

    // Get selection text

    // Read text selection if there is it
    const selection = window.getSelection()?.toString()
    if (selection && selection.length > 0) {
      playerText.value = selection
      return
    }

    // Get pdf text
    const text = await toRaw(currentPages.value).getText({
      isPortrait: isPortrait.value,
    })

    // If it is, save it
    if (text) {
      playerText.value = text
    }
  }

  const onFirstRendering = () => {
    loading.value = false
    emit('firstRendering')
  }

  function onPrevPage() {
    if (pageNum.value <= 1) return
    if (isPortrait.value) {
      pageNum.value--
    } else {
      pageNum.value -= pageNum.value > 2 ? 2 : 1
    }
  }

  function onNextPage() {
    const totalPages = content.value!.totalPages
    if (isPortrait.value) {
      if (pageNum.value >= totalPages) return
      pageNum.value++
    } else {
      if (pageNum.value + 2 <= totalPages - 1) {
        pageNum.value += 2
      }
    }
  }

  const onRangeChange = (value: number) => {
    pageNum.value = value
  }

  const selectPage = (pageNumValue: number) => {
    if (isPortrait.value) {
      pageNum.value = pageNumValue
    } else {
      if (pageNumValue % 2 === 0) {
        if (pageNumValue - 1 !== currentPages.value!.first.pageNum) {
          pageNum.value = pageNumValue - 1
        }
      } else {
        pageNum.value = pageNumValue
      }
    }
  }

  const onSearch = (query: string) => {
    searchQuery.value = query
  }

  const onSearchResultSelection = (value: SearchResult | undefined) => {
    if (value) selectPage(value.pageNum)
    searchResult.value = value

    if (isPortrait.value) {
      searchPanelIsOpen.value = false
    }
  }

  const onBookmarkSelection = (bookmark: PdfReaderBookmark) => {
    selectPage(bookmark.pageNum)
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

  const onUserAnnotationsClick = () => {
    searchPanelIsOpen.value = false
    addCommentPanelIsOpen.value = false
    annotationsPanelIsOpen.value = !annotationsPanelIsOpen.value
    if (annotationsPanelIsOpen.value) {
      emit('userAnnotationsOpen')
    }
  }

  const onAddBookmarkClick = () => {
    newBookmarkIsOpen.value = !newBookmarkIsOpen.value
  }

  const onSearchPanelClick = () => {
    annotationsPanelIsOpen.value = false
    addCommentPanelIsOpen.value = false
    searchPanelIsOpen.value = !searchPanelIsOpen.value
    if (searchPanelIsOpen.value) {
      stopVoiceSpeech()
    }
  }

  const onAddCommentClick = () => {
    searchPanelIsOpen.value = false
    annotationsPanelIsOpen.value = false
    addCommentPanelIsOpen.value = !addCommentPanelIsOpen.value
  }

  const onSpeech = async () => {
    // Toggle
    if (playerIsOpen.value) {
      playerIsOpen.value = false
      return
    }
    playerIsOpen.value = true
  }

  const onPrint = () => {
    showPrint.value = !showPrint.value
  }

  const onQuotes = () => {
    showQuotes.value = !showQuotes.value
    if (showQuotes) {
      emit('quotesOpen')
    }
  }

  const zoom = (zoom: boolean | 'in' | 'out') => {
    const zoomIn = typeof zoom === 'string' ? zoom == 'in' : zoom

    let currentScale = scale.value
    if (zoomIn) {
      if (currentScale <= 0.2) return
      currentScale -= 0.1
    } else {
      if (currentScale >= 1) return
      currentScale += 0.1
    }
    scale.value = currentScale
  }

  // Window events
  const onWheel = (e: WheelEvent) => {
    if (!e.ctrlKey) return

    e.preventDefault()
    const zoomIn = e.deltaY < 0
    zoom(zoomIn)
  }
</script>

<template>
  <LoadingLayer
    ref="el"
    class="relative flex h-full w-full flex-col overflow-x-hidden"
    style="--bar-h: 48px"
    :loading="loading"
  >
    <template v-if="content">
      <TopBar
        :printable="printable"
        style="height: var(--bar-h)"
        :isPortrait="isPortrait"
        :content="content"
        :speechTextAvailable="speechTextAvailable"
        :bookmarksAreEnabled="bookmarks !== null"
        @fullscreen="toggleFullScreen"
        @search="onSearchPanelClick"
        @user-annotations="onUserAnnotationsClick"
        @add-bookmark="onAddBookmarkClick"
        @add-comment="onAddCommentClick"
        @speech="onSpeech"
        @print="onPrint"
        @quotes="onQuotes"
        @change-mode="emit('changeMode', $event)"
        :annotationsEnabled="true"
        :commentsEnabled="true"
        :quoteEnabled="true"
      >
        <template #title> {{ title }}</template>
      </TopBar>

      <div class="relative flex-grow">
        <Document
          class="absolute inset-0"
          :content="content"
          :pageNum="pageNum"
          :scale="scale"
          :searchQuery="searchQuery"
          :searchResult="searchResult"
          @orientationChange="onOrientationChange"
          @paginationChange="onPaginationChange"
          @firstRendering="onFirstRendering"
        ></Document>
      </div>

      <BottomBar
        class="w-full"
        style="height: var(--bar-h)"
        :isPortrait="isPortrait"
        :currentPages="currentPages"
        :totalPages="content.totalPages"
        @back="onPrevPage"
        @next="onNextPage"
        @range-change="onRangeChange($event)"
        @show-page-selection="showPageSelection = true"
      ></BottomBar>

      <Zoom
        @zoom-in="zoom('in')"
        @zoom-out="zoom('out')"
      ></Zoom>

      <Player
        v-if="speechSynthesizer"
        :speechSynthesizer="speechSynthesizer"
        :open="playerIsOpen"
        :text="playerText"
        @close="playerIsOpen = false"
      ></Player>

      <SearchPanel
        :open="searchPanelIsOpen"
        :content="content"
        @search="onSearch"
        @searchResultSelection="onSearchResultSelection"
        @close="searchPanelIsOpen = false"
      ></SearchPanel>

      <UserAnnotationsPanel
        :open="annotationsPanelIsOpen"
        :bookmarks="bookmarks"
        :comments="comments"
        @bookmark-selection="onBookmarkSelection"
        @remove-bookmark="emit('removeBookmark', $event)"
        @remove-comment="emit('removeComment', $event)"
        @remove-page-comments="emit('removePageComments', $event)"
        @close="annotationsPanelIsOpen = false"
      ></UserAnnotationsPanel>

      <AddCommentPanel
        :open="addCommentPanelIsOpen"
        :pageNum="pageNum"
        :totalPages="content.totalPages"
        :comments="currentPageComments"
        @open="emit('addCommentOpen', $event)"
        @add="emit('addComment', $event)"
        @remove="emit('removeComment', { commentId: $event.id })"
        @close="addCommentPanelIsOpen = false"
      ></AddCommentPanel>

      <PageBookmark
        :isPortrait="isPortrait"
        :open="newBookmarkIsOpen"
        :pageNum="pageNum"
        :totalPages="content.totalPages"
        :bookmarks="bookmarks"
        @add="emit('setBookmark', $event)"
        @remove="emit('removeBookmark', $event)"
        @close="newBookmarkIsOpen = false"
      ></PageBookmark>

      <Quotes
        :show="showQuotes"
        :quotes="quotes"
        @close="showQuotes = false"
      ></Quotes>

      <Print
        :print-function="printFunction"
        :show="showPrint"
        :content="content"
        :pageNum="pageNum"
        :editionId="editionId!"
        @close="showPrint = false"
      ></Print>

      <PageSelectionModal
        :show="showPageSelection"
        :page-num="pageNum"
        :total-pages="toRaw(content).totalPages"
        @close="showPageSelection = false"
        @select="selectPage($event.pageNumber)"
      ></PageSelectionModal>
    </template>
  </LoadingLayer>
</template>
