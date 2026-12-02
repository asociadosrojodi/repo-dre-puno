<template>
  <LoadingLayer
    class="relative m-auto flex h-full w-full flex-col overflow-x-hidden"
    style="--bar-h: 48px"
    :loading="loading"
    ref="el"
  >
    <TopBar
      :printable="false"
      style="height: var(--bar-h)"
      :isPortrait="false"
      :speechTextAvailable="false"
      :bookmarksAreEnabled="false"
      @fullscreen="toggleFullScreen"
      @search="null"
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
      <div
        class="pdf-container relative mx-auto flex h-[calc(100vh-12rem)] w-[70%] overflow-hidden rounded-lg shadow"
        :class="{ 'landscape-spacing': pageOrientation === 'landscape' }"
      >
        <canvas
          id="pdf-render-1"
          class="mx-1"
          ref="canvas1"
        ></canvas>
        <canvas
          id="pdf-render-2"
          class="mx-1"
          ref="canvas2"
        ></canvas>
      </div>
      <div
        class="bottom-bar fixed bottom-0 flex w-full items-center justify-between rounded-md bg-white px-2 shadow-md"
      >
        <div class="flex space-x-2">
          <button
            @click="onPrevPage"
            class="rounded bg-gray-300 py-2 px-4 font-bold text-gray-800 hover:bg-gray-400"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="h-2 w-2"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              stroke-width="2"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              />
            </svg>
          </button>

          <button
            @click="onNextPage"
            class="rounded bg-gray-300 py-2 px-4 font-bold text-gray-800 hover:bg-gray-400"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="h-2 w-2"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              stroke-width="2"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M14 5l7 7m0 0l-7 7m7-7H3"
              />
            </svg>
          </button>
        </div>

        <div
          class="d-flex flex w-full justify-center space-x-2 px-2"
          v-if="!isMobile"
        >
          <input
            ref="rangeEl"
            type="range"
            :value="progress"
            min="1"
            class="slider"
            :max="pageCount"
            @input="onInput($event)"
          />
        </div>

        <div class="flex min-w-[8rem] items-center space-x-2">
          <span class="text-xs font-semibold">Pag</span>
          <span class="text-xs font-semibold">{{ pageLabel }}</span>
          <span class="text-xs font-semibold">/</span>
          <span class="text-xs font-semibold">{{ pageCount }}</span>
        </div>
      </div>
    </div>
  </LoadingLayer>
</template>
<script setup lang="ts">
  import LoadingLayer from '@/common/ui/pdf-reader/components/LoadingLayer.vue'
  import { onMounted, onUnmounted, ref } from 'vue'
  import domain from '../domain'
  import { useRoute } from 'vue-router'
  import router from '@/router'
  import CryptoService from '@/common/services/crypto'
  import store from '@/common/store'
  import * as CryptoJS from 'crypto-js'
  import * as pdfjsLib from 'pdfjs-dist'
  import 'pdfjs-dist/build/pdf.worker.entry'
  import TopBar from '@/common/ui/pdf-reader/partials/TopBar.vue'

  const pdfUrl = ref<string>('')
  // const pdfDoc = ref();
  let pdfDoc: pdfjsLib.PDFDocumentProxy | null = null
  const pageNum = ref<number>(1)
  const pageRendering = ref<boolean>(false)
  const pageNumPending = ref<number | null>(null)
  const scale = 1.5
  const progress = ref<number>(1)
  const pageInput = ref<number>(1)
  const pageCount = ref<number>(0)
  const pageLabel = ref<string>('')
  const pageOrientation = ref<'portrait' | 'landscape'>('portrait')

  const canvas1 = ref<HTMLCanvasElement | null>(null)
  const canvas2 = ref<HTMLCanvasElement | null>(null)
  const el = ref<InstanceType<typeof LoadingLayer>>()

  const urlEmbed = ref('')

  const emit = defineEmits<{
    (e: 'changeMode', selectedOption: string): void
  }>()

  const isMobile = ref(window.innerWidth <= 768)

  const title = ref('')
  const loading = ref(true)
  let editionId = 0
  let isAssigned = false

  const route = useRoute()

  const getBookInfo = async () => {
    const { data } = await domain.getInitBookData(editionId, isAssigned)
    title.value = data.title
  }

  const findStartPdf = (buffer: Uint8Array) => {
    const pdfHeader = [0x25, 0x50, 0x44, 0x46]
    for (let i = 0; i < buffer.length - pdfHeader.length; i++) {
      if (
        buffer
          .slice(i, i + pdfHeader.length)
          .every((byte, index) => byte === pdfHeader[index])
      ) {
        return i
      }
    }
    return 0
  }

  const onInput = async (e: Event) => {
    const numberSelected = +(<HTMLInputElement>e.target).value

    let num = numberSelected

    if (!isMobile.value) {
      num = num % 2 === 0 ? num - 1 : num
    }
    progress.value = num
    pageInput.value = num
    await goToPage()
    if (document.activeElement instanceof HTMLElement)
      document.activeElement.blur()
  }

  const getBookAll = async () => {
    try {
      const { data } = await domain.getAllBookBase64(editionId, isAssigned)
      const buffer = new Uint8Array(data)
      const pdfStartIndex = findStartPdf(buffer)
      const cleanBuffer = buffer.slice(pdfStartIndex)
      const blob = new Blob([cleanBuffer], { type: 'application/pdf' })
      urlEmbed.value = URL.createObjectURL(blob)
    } catch (error) {
      console.error('Error ', error)
    }
  }

  const renderPage = async (
    num: number,
    canvas: HTMLCanvasElement | null,
    ctx: CanvasRenderingContext2D | null
  ) => {
    if (!pdfDoc) {
      return
    }
    pageRendering.value = true
    pageCount.value = pdfDoc.numPages
    const page = await pdfDoc.getPage(num)

    const container = canvas?.parentElement
    const maxWidth = container ? container.clientWidth : 900
    const maxHeight = container ? container.clientHeight : 600

    const unscaledViewport = page.getViewport({ scale: 1 })

    pageOrientation.value =
      unscaledViewport.width > unscaledViewport.height
        ? 'landscape'
        : 'portrait'

    if (pageOrientation.value === 'portrait') {
      const viewport = page.getViewport({ scale })
      if (canvas && ctx) {
        canvas.height = viewport.height
        canvas.width = viewport.width
        const renderContext = { canvasContext: ctx, viewport }
        const renderTask = page.render(renderContext)
        await renderTask.promise
        pageRendering.value = false
        pageInput.value = num
        if (pageNumPending.value !== null) {
          renderPage(pageNumPending.value, canvas, ctx)
          pageNumPending.value = null
        }
      }
    } else {
      const scaleMargin = 0.95
      const scaleX = (maxWidth * scaleMargin) / unscaledViewport.width
      const scaleY = (maxHeight * scaleMargin) / unscaledViewport.height
      const autoScale = Math.min(scaleX, scaleY)
      const viewport = page.getViewport({ scale: autoScale })

      if (canvas && ctx) {
        canvas.height = viewport.height
        canvas.width = viewport.width
        canvas.style.width = `${viewport.width}px`
        canvas.style.height = `${viewport.height}px`
        const renderContext = { canvasContext: ctx, viewport }
        const renderTask = page.render(renderContext)
        await renderTask.promise
        pageRendering.value = false
        pageInput.value = num
        if (pageNumPending.value !== null) {
          renderPage(pageNumPending.value, canvas, ctx)
          pageNumPending.value = null
        }
      }
    }
  }

  const toggleFullScreen = () => {
    if (!document.fullscreenElement) {
      el.value?.$el.requestFullscreen()
    } else {
      document.exitFullscreen()
    }
  }

  const renderTwoPages = async (num: number) => {
    await renderPage(
      num,
      canvas1.value,
      canvas1.value?.getContext('2d') || null
    )

    if (num + 1 <= pdfDoc!.numPages) {
      await renderPage(
        num + 1,
        canvas2.value,
        canvas2.value?.getContext('2d') || null
      )
      pageLabel.value = num + ' - ' + (num + 1)
    }
  }

  const queueRenderPage = async (
    num: number,
    canvas: HTMLCanvasElement | null,
    ctx: CanvasRenderingContext2D | null
  ) => {
    if (pdfDoc === null) {
      pdfDoc = await pdfjsLib.getDocument(pdfUrl.value).promise
    }
    if (pageRendering.value) {
      pageNumPending.value = num
    } else {
      if (isMobile.value) {
        renderPage(num, canvas, ctx)
        pageLabel.value = num.toString()
        canvas2.value!.style.display = 'none'
      } else {
        renderTwoPages(num)
        canvas2.value!.style.display = 'block'
      }
    }
  }

  const goToPage = async () => {
    const num = pageInput.value
    if (num >= 1 && num <= pageCount.value) {
      pageNum.value = num
      loading.value = true
      await queueRenderPage(
        num,
        canvas1.value,
        canvas1.value?.getContext('2d') || null
      )
      loading.value = false
    }
  }

  const onPrevPage = async () => {
    if (pageNum.value > 1) {
      pageNum.value = isMobile.value ? pageNum.value - 1 : pageNum.value - 2
      loading.value = true
      await queueRenderPage(
        pageNum.value,
        canvas1.value,
        canvas1.value?.getContext('2d') || null
      )
      console.log({ renderPage: pageNum.value })
      loading.value = false
    }
  }

  const onNextPage = async () => {
    if (pageNum.value < pageCount.value - 1) {
      pageNum.value = isMobile.value ? pageNum.value + 1 : pageNum.value + 2
      loading.value = true
      await queueRenderPage(
        pageNum.value,
        canvas1.value,
        canvas1.value?.getContext('2d') || null
      )
      console.log({ renderPage: pageNum.value })
      loading.value = false
    }
  }

  const onKeyDown = async (ev: KeyboardEvent) => {
    if (ev.key === 'ArrowRight') {
      await onNextPage()
    } else if (ev.key === 'ArrowLeft') {
      await onPrevPage()
    }
  }

  onMounted(async () => {
    var token = route.query['token']
    if (!token) return router.push('/')
    token = token.toString()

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

    Promise.all([getBookInfo(), getBookAll()]).finally(async () => {
      pdfUrl.value = urlEmbed.value
      pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`
      await queueRenderPage(
        pageNum.value,
        canvas1.value,
        canvas1.value?.getContext('2d') || null
      )
      loading.value = false
    })

    document.addEventListener('keydown', onKeyDown)
  })

  onUnmounted(() => {
    document.removeEventListener('keydown', onKeyDown)
  })
</script>
<style>
  .arrow-left {
    font-size: 40px;
    position: absolute;
    left: 20px;
    top: 48%;
  }

  .arrow-right {
    font-size: 20px;
    position: absolute;
    right: 20px;
    top: 48%;
  }

  #page-info {
    position: absolute;
    bottom: 40px;
    left: 45%;
    background-color: black;
    padding: 10px 20px;
    color: white;
  }

  .pdf-container {
    display: flex;
    justify-content: center;
  }

  .pdf-container canvas {
    margin-top: 15px;
    height: calc(100vh - 12rem);
    border: solid 3px lightgray;
    box-shadow: 0 14px 28px rgba(0, 0, 0, 0.25), 0 10px 10px rgba(0, 0, 0, 0.22);
  }

  .bottom-bar {
    box-shadow: 0 14px 28px rgba(0, 0, 0, 0.25), 0 10px 10px rgba(0, 0, 0, 0.22);
    height: 60px;
    width: 70%;
  }
  .pdf-container {
    display: flex;
    justify-content: center;
    align-items: center;
    width: 100%;
    height: calc(100vh - 12rem);
    overflow: hidden; /* Cambia a hidden para evitar scroll */
  }

  .pdf-container canvas {
    max-width: 100%;
    max-height: 100%;
    margin: 0 8px;
    border: solid 3px lightgray;
    box-shadow: 0 14px 28px rgba(0, 0, 0, 0.25), 0 10px 10px rgba(0, 0, 0, 0.22);
    height: auto;
    width: auto;
  }

  .pdf-container.landscape-spacing canvas {
    max-width: 90%;
    max-height: 90%;
  }
  .pdf-container.landscape-spacing canvas:first-child {
    margin-left: 16px !important;
    margin-right: 0 !important;
  }
  .pdf-container.landscape-spacing canvas:last-child {
    margin-left: 0 !important;
    margin-right: 16px !important;
  }
</style>
