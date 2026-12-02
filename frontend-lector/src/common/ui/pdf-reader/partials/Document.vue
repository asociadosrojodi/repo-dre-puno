<script setup lang="ts">
  import { onBeforeMount, onMounted, onUnmounted, ref, toRaw, watch } from 'vue'
  // import * as pdfjsLib from 'pdfjs-dist'
  import PageView from './document/PageView.vue'
  import { RenderingRequest } from '../pdfjs/pdf-page-view'
  // import { PagePair } from '../models'

  /* https://github.com/mozilla/pdf.js/blob/master/examples/components/pageviewer.html */
  import 'pdfjs-dist/web/pdf_viewer.css'
  import { SearchResult } from '../pdfjs/search'
  // import { PagePair } from '../internal'
  import { PageCouple } from '../page-couple'
  import { PdfReaderContent } from '../content'
  import { Subscription } from 'rxjs'
  import { PdfPage } from '../pdfjs/pdf-page'

  import * as pdfjsLib from 'pdfjs-dist'
  import { Environment } from '@/common/services/environment'

  // import pdfWorkerJsPath from 'pdfjs-dist/build/pdf.worker.js'
  // import pdfWorkerJsPath from '../../../../assets/pdfjs/pdf.worker.js.file'

  // import pdfWorkerPath from '../pdf.worker.txt'

  // if (Environment.dev) {
  //   pdfjsLib.GlobalWorkerOptions.workerSrc =
  //     '/node_modules/pdfjs-dist/build/pdf.worker.js'
  // } else {
  //   pdfjsLib.GlobalWorkerOptions.workerSrc = '/assets/pdf.worker.js'
  // }

  // pdfjsLib.GlobalWorkerOptions.workerSrc =
  //   `https://cdnjs.cloudflare.com/ajax/libs` +
  //   `/pdf.js/${pdfjsLib.version}/pdf.worker.js`

  console.log({env: Environment.mobileReaderBuildEnabled})
  if (Environment.mobileReaderBuildEnabled) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'assets/pdf.worker.js'
  } else {
    pdfjsLib.GlobalWorkerOptions.workerSrc =
      `https://cdnjs.cloudflare.com/ajax/libs` +
      `/pdf.js/${pdfjsLib.version}/pdf.worker.js`
  }

  // Props
  const props = defineProps<{
    content: PdfReaderContent
    scale: number
    pageNum: number
    searchQuery: string
    searchResult?: SearchResult
    // downloadCounter: number
  }>()

  const emit = defineEmits<{
    // (e: 'orientationChange', isPortrait: boolean): void
    // (e: 'paginationChange', value: PageCouple): void
    (e: 'orientationChange', event: { isPortrait: boolean }): void
    (e: 'paginationChange', event: { pageCouple: PageCouple }): void
    (e: 'firstRendering'): void
  }>()

  // Refs
  const containerEl = ref<HTMLElement>()
  const contentEl = ref<HTMLElement>()
  const updateTextLayerCounter = ref(1)
  const renderingRequest1 = ref<RenderingRequest | null>(null)
  const renderingRequest2 = ref<RenderingRequest | null>(null)
  const page2IsVisible = ref(false)

  // Vars
  const naturalScaleHeightFactor = 0.9
  const naturalScaleWidthFactor = 0.9
  let isPortrait = false
  let naturalScaleHeight = 0
  let pageNum1: number | null = null
  let pageNum2: number | null = null
  let pdfPage1: PdfPage | null = null
  let pdfPage2: PdfPage | null = null
  let firstRendering1 = false
  let firstRendering2 = false
  let firstRendering = false
  let draggable = false

  // Watch
  watch(
    () => props.pageNum,
    () => setPages()
  )
  watch(
    () => props.scale,
    () => requestRendering()
  )

  let subscription: Subscription

  // Hooks
  onMounted(() => {
    window.addEventListener('resize', onResize)
    window.addEventListener('keypress', onKeypress)
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    setPages()

    const dataController = toRaw(props.content)
    subscription = dataController.partLoadEvent.subscribe(onPartLoad)
  })

  onUnmounted(() => {
    window.removeEventListener('resize', onResize)
    window.removeEventListener('keypress', onKeypress)
    window.removeEventListener('keydown', onKeyDown)
    window.removeEventListener('keyup', onKeyUp)
    subscription.unsubscribe()
  })

  // Methods
  const centerContent = () => {
    const content = contentEl.value as HTMLElement
    if (!content) return
    const container = containerEl.value!

    const centerVertically = content.clientHeight < container.clientHeight
    if (centerVertically) {
      const marginTop = (container.clientHeight - content.clientHeight) * 0.5
      content.style.marginTop = `${marginTop}px`
    } else {
      content.style.marginTop = '0'
    }

    const centerHorizontally = content.clientWidth < container.clientWidth
    if (centerHorizontally) {
      const marginLeft = (container.clientWidth - content.clientWidth) * 0.5
      content.style.marginLeft = `${marginLeft}px`
    } else {
      content.style.marginLeft = '0'
    }

    updateTextLayerCounter.value++
  }

  const onPartLoad = ({
    startPage,
    endPage,
  }: {
    startPage: number
    endPage: number
  }) => {
    if (
      (pageNum1 && pageNum1 >= startPage && pageNum1 <= endPage) ||
      (pageNum2 && pageNum2 >= startPage && pageNum2 <= endPage)
    ) {
      setPages()
    }
  }

  const setPages = async () => {
    const PdfReaderContent = toRaw(props.content)

    pageNum1 = props.pageNum
    pdfPage1 = await PdfReaderContent.getPage(pageNum1)

    if (!isPortrait && pageNum1 < PdfReaderContent.totalPages) {
      pageNum2 = props.pageNum + 1
      pdfPage2 = (await PdfReaderContent.getPage(pageNum2))!
    } else {
      // pageNum2 = null
      pdfPage2 = null
    }

    const pageCouple = PageCouple.build({
      first: { pageNum: pageNum1, pdfPage: pdfPage1! },
      second:
        pageNum2 && pdfPage2 ? { pageNum: pageNum2, pdfPage: pdfPage2 } : null,
    })
    emit('paginationChange', { pageCouple })

    // Finally
    resize()
  }

  function resize() {
    if (pdfPage1 === null) {
      requestRendering()
      return
    }

    // Container aspect ratio
    const container = contentEl.value!.parentElement as HTMLElement
    const containerRect = container.getBoundingClientRect()
    const containerAspectRatio = containerRect.width / containerRect.height

    isPortrait = containerAspectRatio <= 1
    emit('orientationChange', { isPortrait })
    page2IsVisible.value = pdfPage2 !== null && !isPortrait

    // Content aspect ratio
    const viewport1 = pdfPage1.getViewport({ scale: 1 })
    let contentAspectRatio: number
    if (page2IsVisible.value) {
      // Double page
      const viewport2 = pdfPage2!.getViewport({ scale: 1 })
      contentAspectRatio =
        (viewport1.width + viewport2.width) /
        Math.max(viewport1.height, viewport2.height)
    } else {
      // Single page
      contentAspectRatio = viewport1.width / viewport1.height
    }

    // Calculate natural scale height of content
    if (contentAspectRatio > containerAspectRatio) {
      naturalScaleHeight =
        (containerRect.width * naturalScaleWidthFactor) / contentAspectRatio
    } else {
      naturalScaleHeight = containerRect.height * naturalScaleHeightFactor
    }

    requestRendering()
  }

  const requestRendering = () => {
    // // New
    // const sideLength = naturalScaleHeight * props.scale * 0.5
    // defaultSize.value = { height: sideLength, width: sideLength }

    renderingRequest1.value = pdfPage1
      ? {
          pdfPage: pdfPage1.instance,
          pageNum: pageNum1!,
          naturalScaleHeight: naturalScaleHeight,
          scale: props.scale,
        }
      : null
    if (!isPortrait) {
      renderingRequest2.value = pdfPage2
        ? {
            pdfPage: pdfPage2.instance,
            pageNum: pageNum2!,
            naturalScaleHeight: naturalScaleHeight,
            scale: props.scale,
          }
        : null
    }
    return
  }

  // Events
  const onRender1 = () => {
    centerContent()
    if (!firstRendering) {
      firstRendering1 = true
      if (page2IsVisible.value) {
        if (firstRendering1 && firstRendering2) {
          firstRendering = true
          emit('firstRendering')
        }
      } else {
        emit('firstRendering')
      }
    }
  }

  const onRender2 = () => {
    centerContent()
    if (!firstRendering) {
      firstRendering2 = true
      if (firstRendering1 && firstRendering2) {
        firstRendering = true
        emit('firstRendering')
      }
    }
  }

  // DOM events
  const onResize = () => {
    resize()
  }

  const onKeypress = (e: KeyboardEvent) => {}

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.ctrlKey) {
      draggable = true
      containerEl.value!.classList.add('draggable')
      window.addEventListener('mousedown', mouseDownHandler)
    }
  }

  const onKeyUp = (e: KeyboardEvent) => {
    if (e.code.includes('Control')) {
      draggable = false
      containerEl.value!.classList.remove('draggable')
      window.removeEventListener('mousedown', mouseDownHandler)
      containerEl.value!.removeEventListener('mousemove', mouseMoveHandler)
      containerEl.value!.removeEventListener('mouseup', mouseUpHandler)
    }
  }

  let pos = { top: 0, left: 0, x: 0, y: 0 }

  const mouseDownHandler = (e: MouseEvent) => {
    if (draggable) {
      pos = {
        // The current scroll
        left: containerEl.value!.scrollLeft,
        top: containerEl.value!.scrollTop,
        // Get the current mouse position
        x: e.clientX,
        y: e.clientY,
      }

      containerEl.value!.addEventListener('mousemove', mouseMoveHandler)
      containerEl.value!.addEventListener('mouseup', mouseUpHandler)
    }
  }

  const mouseMoveHandler = (e: MouseEvent) => {
    // How far the mouse has been moved
    const dx = e.clientX - pos.x
    const dy = e.clientY - pos.y

    // Scroll the element
    containerEl.value!.scrollTop = pos.top - dy
    containerEl.value!.scrollLeft = pos.left - dx
  }

  const mouseUpHandler = () => {
    containerEl.value!.removeEventListener('mousemove', mouseMoveHandler)
    containerEl.value!.removeEventListener('mouseup', mouseUpHandler)
  }
</script>
<template>
  <div
    ref="containerEl"
    class="overflow-auto bg-slate-500"
  >
    <div
      ref="contentEl"
      class="flex w-min items-center transition-all"
    >
      <PageView
        class="page-view"
        :renderingRequest="<any>renderingRequest1"
        :searchQuery="searchQuery"
        :searchResult="searchResult"
        :updateTextLayerCounter="updateTextLayerCounter"
        @render="onRender1"
        @resize="centerContent"
      ></PageView>
      <PageView
        class="page-view"
        :class="{ hidden: !page2IsVisible }"
        :renderingRequest="<any>renderingRequest2"
        :searchQuery="searchQuery"
        :searchResult="searchResult"
        :updateTextLayerCounter="updateTextLayerCounter"
        @render="onRender2"
        @resize="centerContent"
      ></PageView>
    </div>
  </div>
</template>
<style>
  .page-view mark {
    color: transparent;
  }

  .textLayer {
    opacity: 0.5;
  }

  .draggable {
    user-select: none;
    cursor: grab;
  }
</style>
