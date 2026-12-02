<script setup lang="ts">
  import { onMounted, onUnmounted, ref, toRaw } from 'vue'
  import { PdfReaderContent } from '@/common/ui/pdf-reader/content'
  import PdfDocument from '@/common/ui/pdf-reader/partials/Document.vue'
  import { SearchResult } from '@/common/ui/pdf-reader/pdfjs/search'
  import { PageCouple } from '@/common/ui/pdf-reader/page-couple'
  import { PdfReaderSpeechSynthesizer } from '@/common/ui/pdf-reader/core/synth'
  import { FileService } from '@/common/services/file'
  import { FlutterChannel } from './flutter_channel'

  /// Vars
  const channel = new FlutterChannel()
  let isFullBookAvailable = false

  // console.log('😗 hi! I am a mobile reader')

  /// Refs
  const dataController = ref<PdfReaderContent>()
  const pageNum = ref(1)
  const scale = ref(1)
  const searchQuery = ref('')
  const searchResult = ref<SearchResult>()
  const speechSynthesizer = ref<PdfReaderSpeechSynthesizer>()

  const currentPages = ref<PageCouple>()
  // const loading = ref(true)
  const isPortrait = ref(false)
  const playerText = ref('')

  /// Hooks
  onMounted(() => {
    // console.log('😗 onMounted')
    channel.subscribe({
      // onSetFullBookAvailability: onChannelSetFullBookAvailability,
      onInitLoad: onChannelInitLoad,
      onPageChange: onChannelPageChange,
    })
    channel.notifyMounted()
  })

  onUnmounted(() => {
    channel.dispose()
  })

  /// Channel events
  // const onChannelSetFullBookAvailability = (event: {
  //   isAvailable: boolean
  // }) => {
  //   console.log(`👻 onChannelSetFullBookAvailability: ${JSON.stringify(event)}`)
  //   isFullBookAvailable = event.isAvailable
  // }

  const onChannelInitLoad = async (event: {
    numberOfPages: number
    offlineBookIsAvailable: boolean
  }) => {
    console.log(`👻 onChannelInitLoad: ${JSON.stringify(event)}`)

    isFullBookAvailable = event.offlineBookIsAvailable ?? false

    // if (isFullBookAvailable) {
    //   console.log(`👻 onChannelInitLoad: getting full book`)
    //   dataController.value = await PdfReaderContent.initEmpty({
    //     totalPages: event.numberOfPages,
    //     partSize: event.numberOfPages,
    //   })
    //   const uniquePartBase64 = await channel.getFullBookAsBase64()
    //   const uniquePartUint8Array =
    //     FileService.base64ToUint8Array(uniquePartBase64)
    //   await toRaw(dataController.value)!.loadPart(0, uniquePartUint8Array)
    //   return
    // }

    // Create content controller
    dataController.value = await PdfReaderContent.initEmpty({
      totalPages: event.numberOfPages,
      partSize: isFullBookAvailable ? event.numberOfPages : 4,
    })

    // Fetch first part
    await requestPart(0)
  }

  const onChannelPageChange = async (event: { pageNumber: number }) => {
    console.log(`👻 onChannelPageChange: ${JSON.stringify(event)}`)
    pageNum.value = event.pageNumber

    const parts = toRaw(dataController.value)!.getParts()
    const index = parts.findIndex(
      (part) => pageNum.value >= part.startPage && pageNum.value <= part.endPage
    )

    if (parts[index].pdfDoc == null) {
      await requestPart(index)
    }
  }

  /// Methods
  const requestPart = async (index: number) => {
    console.log(`👻 requestPart: ${JSON.stringify({ index })}`)
    const { startPage, endPage } = toRaw(dataController.value)!.getPart(index)
    const firstPartBase64 = await channel.getBookPartAsBase64({
      startPage,
      endPage,
    })
    console.log(
      `👻 requestPart: obtained successfully ${JSON.stringify({ index })}`
    )
    const firstPartUint8Array = FileService.base64ToUint8Array(firstPartBase64)
    await toRaw(dataController.value)!.loadPart(index, firstPartUint8Array)
  }

  const updateSpeechText = async () => {
    // Reset
    playerText.value = ''

    // Check if there is available text
    if (!speechSynthesizer.value) return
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

  // Events
  const onOrientationChange = (event: { isPortrait: boolean }) => {
    isPortrait.value = event.isPortrait
  }

  const onPaginationChange = (event: { pageCouple: PageCouple }) => {
    currentPages.value = event.pageCouple
    updateSpeechText()
  }

  const onFirstRendering = () => {
    channel.notifyFirstRendering()
  }
</script>

<template>
  <PdfDocument
    v-if="dataController"
    class="h-screen w-screen"
    :content="dataController"
    :pageNum="pageNum"
    :scale="scale"
    :searchQuery="searchQuery"
    :searchResult="searchResult"
    @orientationChange="onOrientationChange"
    @paginationChange="onPaginationChange"
    @firstRendering="onFirstRendering"
  ></PdfDocument>
</template>
