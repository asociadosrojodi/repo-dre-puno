<template>
  <div>
    <div v-if="selectedTab === ReaderModeTypeEnum.light">
      <PdfReaderLight />
    </div>

    <div v-if="selectedTab === ReaderModeTypeEnum.pdf">
      <PdfReaderPdf />
    </div>

    <div v-if="selectedTab === ReaderModeTypeEnum.text">
      <PdfReaderText />
    </div>
    <div v-if="selectedTab === ReaderModeTypeEnum.visor">
      <PdfReader :height="height" />
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed, onMounted, onUnmounted, ref } from 'vue'
  import PdfReader from './PdfReader.vue'
  import PdfReaderText from './PdfReaderText.vue'
  import { ReaderModeTypeEnum } from '@/common/store/models'
  import store from '@/common/store'
  import PdfReaderPdf from './PdfReaderPdf.vue'
  import PdfReaderLight from './PdfReaderLight.vue'
  import { useRoute } from 'vue-router'
  import CryptoService from '@/common/services/crypto'
  import router from '@/router'
  import * as CryptoJS from 'crypto-js'

  import domain from '../domain'

  defineProps<{
    height: string
  }>()

  const selectedTab = computed<ReaderModeTypeEnum>(
    () => store.state.modeReadBook
  )
  const route = useRoute()

  const data = ref<{
    editionId: number
    isAssigned: boolean
  }>()

  const centralVisitsId = ref<number>()
  const readingTime = ref<number>(0)
  let intervalId: number | null = null

  const updateVisitedBookTime = () => {
    if (centralVisitsId.value) {
      domain.updateVisitedBookTime({
        centralVisitsId: centralVisitsId.value,
        readingTime: readingTime.value,
      })
    }
  }
  const startReadingTimer = () => {
    intervalId = window.setInterval(() => {
      readingTime.value += 1
    }, 1000)
  }
  const stopReadingTimer = () => {
    if (intervalId) {
      clearInterval(intervalId)
      intervalId = null
    }
  }

  const handleVisibilityChange = () => {
    if (document.hidden) {
      stopReadingTimer()
    } else {
      startReadingTimer()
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

    data.value = JSON.parse(jsonData)

    await domain
      .setVisitedBook({
        editionId: data.value!.editionId,
        isAssigned: data.value!.isAssigned,
      })
      .then((response) => {
        centralVisitsId.value = response.data.centralVisitsId
      })

    startReadingTimer()

    window.addEventListener('beforeunload', updateVisitedBookTime)

    document.addEventListener('visibilitychange', handleVisibilityChange)
  })

  onUnmounted(() => {
    window.removeEventListener('beforeunload', updateVisitedBookTime)
    document.removeEventListener('visibilitychange', handleVisibilityChange)

    stopReadingTimer()

    updateVisitedBookTime()
  })
</script>
