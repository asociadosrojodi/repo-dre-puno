<script setup lang="ts">
  import * as pdfjsLib from 'pdfjs-dist'
  import { computed, onMounted, onUnmounted, ref, toRaw, watch } from 'vue'
  import { PdfPageView, RenderingRequest } from '../../pdfjs/pdf-page-view'
  import { SearchResult } from '../../pdfjs/search'
  import LoadingLayer from '../../components/LoadingLayer.vue'
  import Spinner from '../../components/Spinner.vue'

  // Props
  const props = defineProps<{
    renderingRequest: RenderingRequest | null
    searchQuery: string
    searchResult?: SearchResult
    updateTextLayerCounter: number
  }>()

  const emit = defineEmits<{
    (e: 'render'): void
    (e: 'resize'): void
    (e: 'first-render'): void
    (e: 'pageChange', value: pdfjsLib.PDFPageProxy): void
  }>()

  // Refs
  const el = ref<HTMLDivElement | null>(null)
  const ghostEl = ref<HTMLDivElement | null>(null)
  const isEmpty = computed(() => props.renderingRequest === null)
  const isChangingPage = ref<number>()
  const isRendering = ref(false)
  // const ghostWidth = ref(0)

  // Vars
  let controller: PdfPageView | null = null

  // Watch
  watch(
    () => props.renderingRequest,
    () => requestRendering()
  )

  watch(
    () => props.searchQuery,
    () => handleSearchQuery()
  )

  watch(
    () => props.searchResult,
    () => handleSearchResult()
  )

  watch(
    // Required because of change of position of the page in the screen
    () => props.updateTextLayerCounter,
    () => controller?.updateTextLayer()
  )

  let rendered = false

  // Hooks
  onMounted(async () => {
    // Init PageViewController
    controller = await PdfPageView.fromDocument({
      container: el.value!,
      // isPureXfa: props.isPureXfa,
      isPureXfa: false,
      onRenderStart({ pageNum }) {
        // console.log('onRenderStart ' + pageNum)
        isRendering.value = true
      },
      onRenderEnd({ pageNum }) {
        // Handle page rendering
        if (pageNum === isChangingPage.value) {
          isChangingPage.value = undefined
        }

        // Notify rendering events
        isRendering.value = false
        if (!rendered) {
          rendered = true
          emit('first-render')
        }
        emit('render')

        // Handle search
        handleSearchQuery().then(handleSearchResult)
      },
      onResize({ width }) {
        // ghostWidth.value = width
        emit('resize')
      },
      onPageChange({ pageNum }) {
        isChangingPage.value = pageNum
      },
    })
    requestRendering()
  })

  onUnmounted(() => {
    controller!.dispose()
  })

  // Methods
  const requestRendering = () => {
    const renderingRequest = toRaw(props.renderingRequest)
    if (!renderingRequest) return
    controller!.render(renderingRequest)
  }

  // Events
  const handleSearchQuery = async () => {
    await controller!.search(props.searchQuery)
  }

  const handleSearchResult = async () => {
    if (!props.searchResult) return
    await controller!.highlightSearchResult(props.searchResult)
  }

  // DOM events
  const onMousemove = (e: MouseEvent) => {}
</script>
<template>
  <LoadingLayer :loading="isEmpty || isChangingPage !== undefined">
    <div
      ref="el"
      class="relative overflow-hidden"
      @mousemove="onMousemove"
    >
      <!-- :style="{ filter: `blur(${ghostWidth * 0.001}px)` }" -->
      <canvas
        ref="ghostEl"
        class="page-ghost absolute inset-0"
        style="filter: blur(1px)"
      >
      </canvas>
      <Spinner
        not-use-font-size
        class="absolute top-[2%] left-[2%] w-[5%] text-slate-500"
        :class="{ hidden: !(isRendering && isChangingPage === undefined) }"
      ></Spinner>
    </div>
  </LoadingLayer>

  <!-- EXAMPLE OF WHAT IS RENDERED -->
  <!--
  <div class="relative overflow-hidden">
    <canvas class="page-ghost absolute inset-0"></canvas>
    <div
      class="page"
      data-page-number="12"
      role="region"
      aria-label="Page 12"
      data-loaded="true"
      style="width: 324px; height: 413px"
    >
      <div
        class="canvasWrapper"
        style="width: 324px; height: 413px"
      >
        <canvas
          role="presentation"
          width="1296"
          height="1656"
          style="width: 324px; height: 414px"
        ></canvas>
      </div>
      <div
        class="textLayer"
        style="width: 324px; height: 413px; top: 0px; left: 0px"
      >
        <div class="endOfContent"></div>
      </div>
    </div>
  </div>
  -->
</template>
