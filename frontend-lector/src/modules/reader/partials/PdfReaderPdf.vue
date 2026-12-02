<template>
  <LoadingLayer
    ref="el"
    class="relative m-auto flex h-full w-full flex-col overflow-x-hidden"
    style="--bar-h: 48px"
    :loading="loading"
  >
    <TopBar
      :printable="false"
      style="height: var(--bar-h)"
      :isPortrait="false"
      :content="content"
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
        class="relative h-[calc(100vh-12rem)] w-[85%] rounded-lg bg-white shadow"
      >
        <embed
          :src="urlEmbed"
          type="application/pdf"
          class="h-full w-full"
        />
        <div></div>
      </div>
    </div>
  </LoadingLayer>
</template>
<script setup lang="ts">
  import LoadingLayer from '@/common/ui/pdf-reader/components/LoadingLayer.vue'
  import TopBar from '@/common/ui/pdf-reader/partials/TopBar.vue'
  import { computed, onMounted, ref, toRaw } from 'vue'
  import domain from '../domain'
  import { useRoute } from 'vue-router'
  import router from '@/router'
  import CryptoService from '@/common/services/crypto'
  import store from '@/common/store'
  import * as CryptoJS from 'crypto-js'
  import { PdfReaderContent } from '@/common/ui/pdf-reader/content'

  const urlEmbed = ref('')

  const emit = defineEmits<{
    (e: 'changeMode', selectedOption: string): void
  }>()

  const title = ref('')
  const loading = ref(true)
  let editionId = 0
  let isAssigned = false

  const route = useRoute()

  const el = ref<InstanceType<typeof LoadingLayer>>()

  const dataController = ref<PdfReaderContent>()

  const content = computed(() => toRaw(dataController!.value!))

  const getBookInfo = async () => {
    const { data } = await domain.getInitBookData(editionId, isAssigned)
    title.value = data.title
  }

  const toggleFullScreen = () => {
    if (!document.fullscreenElement) {
      el.value?.$el.requestFullscreen()
    } else {
      document.exitFullscreen()
    }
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

  const getBookAll = async () => {
    try {
      const { data } = await domain.getAllBookBase64(editionId, isAssigned)
      const buffer = new Uint8Array(data)
      const pdfStartIndex = findStartPdf(buffer)
      const cleanBuffer = buffer.slice(pdfStartIndex)
      // bufferPdf.value = cleanBuffer
      const blob = new Blob([cleanBuffer], { type: 'application/pdf' })
      urlEmbed.value = URL.createObjectURL(blob)
      // await loadPdf()
    } catch (error) {
      console.error('Error ', error)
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

    Promise.all([getBookInfo(), getBookAll()]).finally(() => {
      loading.value = false
    })
  })
</script>
<style>
  canvas {
    border: 1px solid #000;
    width: 100%;
    height: auto;
  }

  .hidden-buttons {
    width: 10rem;
    height: 2rem;
    position: absolute;
    right: 10px;
    top: 0;
    background-color: #3b3b3b;
  }
</style>
