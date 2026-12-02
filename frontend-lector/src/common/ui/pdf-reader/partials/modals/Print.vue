<script setup lang="ts">
  import Modal from '../../components/Modal.vue'
  import { computed, watch, ref, toRaw, onMounted } from 'vue'
  // import { PDFDocument } from 'pdf-lib'
  import { PdfReaderContent } from '../../content'
  // import { downloadArrayBuffer } from '../../dom'
  // import domain from '@/modules/reader/domain'
  // import CryptoService from '@/common/services/crypto'
  // import * as CryptoJS from 'crypto-js'
  // import { FlutterWebView } from '@/modules/reader/partials/flutter-webview'

  const props = defineProps<{
    show: boolean
    content: PdfReaderContent
    pageNum: number
    editionId: number
    printFunction: Function
  }>()

  // const data = computed(() => toRaw(props.dataController))
  const page = ref('1')
  const until = ref('1')
  const multiplePages = ref(false)
  const loading = ref(false)
  const errorMessage = ref<string>()

  const maxPages = 3

  const emit = defineEmits(['close'])

  watch(
    () => props.show,
    (show) => {
      if (show) {
        onOpen()
      } else {
        page.value = '1'
        until.value = '1'
        multiplePages.value = false
        errorMessage.value = undefined
      }
    }
  )

  function onInput1(e: Event) {
    page.value = (<HTMLInputElement>e.target).value
    until.value = page.value
  }

  function onInput2(e: Event) {
    until.value = (<HTMLInputElement>e.target).value
  }

  function onInput3(e: Event) {
    multiplePages.value = (<HTMLInputElement>e.target).checked
  }

  function onOpen() {
    page.value = props.pageNum.toString()
    until.value = page.value
  }

  async function onAccept() {
    const startPageNum = Number.parseInt(page.value)
    if (isNaN(startPageNum)) {
      errorMessage.value = `Valor inválido`
      return
    }
    if (startPageNum < 1) {
      errorMessage.value = `Valor inválido: ${startPageNum} es menor que 1`
      return
    }
    let endPageNum = Number.parseInt(until.value)
    if (multiplePages) {
      if (isNaN(endPageNum)) {
        errorMessage.value = `Valor inválido`
        return
      }
      if (endPageNum > props.content.totalPages) {
        errorMessage.value = `Valor inválido: ${endPageNum} es mayor que ${props.content.totalPages}`
        return
      }
      if (
        endPageNum < startPageNum ||
        Math.abs(startPageNum - endPageNum) >= maxPages
      ) {
        errorMessage.value = 'Rango inválido'
        return
      }
    } else {
      endPageNum = startPageNum
    }

    // function range(startIndex: number, endIndex: number) {
    //   let length = endIndex - startIndex + 1
    //   return Array.from({ length }, (_, i) => startIndex + i)
    // }

    // async function extractPdfPage(arrayBuff: Uint8Array): Promise<Uint8Array> {
    //   const pdfSrcDoc = await PDFDocument.load(arrayBuff)
    //   const pdfNewDoc = await PDFDocument.create()
    //   const pages = await pdfNewDoc.copyPages(
    //     pdfSrcDoc,
    //     range(startPageNum - 1, endPageNum - 1)
    //   )
    //   pages.forEach((page) => pdfNewDoc.addPage(page))
    //   const newpdf = await pdfNewDoc.save()
    //   return newpdf
    // }

    loading.value = true

    // domain
    //   .encryptedBook2(props.editionId, startPageNum, endPageNum)
    //   .then((result) => {
    //     const binary = CryptoService.decrypt(
    //       CryptoJS.enc.Base64.parse(result.data.base64),
    //       result.data.publicKey
    //     )

    //     if (FlutterWebView.isAvailable) {
    //       FlutterWebView.callHandler('downloadPdfExtract', [
    //         binary.toString(CryptoJS.enc.Base64),
    //       ])
    //       return
    //     }

    //     downloadArrayBuffer({
    //       arrayBuffer: CryptoService.wordArrayToUint8Array(binary),
    //       filename: 'extract.pdf',
    //       mimeType: 'application/pdf',
    //     })
    //   })
    //   .finally(() => {
    //     loading.value = false
    //     emit('close')
    //   })

    await props.printFunction(props.editionId, startPageNum, endPageNum)

    loading.value = false
    emit('close')
  }
</script>
<template>
  <Modal
    :open="show"
    :loading="loading"
    @close="emit('close')"
  >
    <template #title> Imprimir </template>

    <div class="flex flex-col">
      <div
        class=""
        :class="multiplePages ? 'grid grid-cols-2 gap-4' : ''"
      >
        <div class="flex flex-col">
          <label for="">{{ multiplePages ? 'Desde' : 'Página' }}</label>
          <input
            class="pdf-reader-input"
            type="number"
            :value="page"
            :min="1"
            :max="content.totalPages.toString()"
            @input="onInput1($event)"
          />
        </div>
        <div
          class="flex flex-col"
          :class="{ hidden: !multiplePages }"
        >
          <label
            for=""
            class=""
          >
            Hasta
          </label>
          <input
            class="pdf-reader-input"
            type="number"
            :value="until"
            :min="page"
            :max="Math.min(Number.parseInt(page) + 2, content.totalPages)"
            @input="onInput2($event)"
          />
        </div>
      </div>
      <div
        v-if="errorMessage"
        class="text-sm text-red-500"
      >
        {{ errorMessage }}
      </div>
      <div class="mt-4 flex items-center">
        <input
          id="pdf_reader_a_checkbox"
          class="rounded-md"
          type="checkbox"
          :checked="multiplePages"
          @input="onInput3($event)"
        />
        <label
          for="pdf_reader_a_checkbox"
          class="ml-2 leading-none"
        >
          Múltiples páginas
        </label>
      </div>
      <p
        v-if="multiplePages"
        class="mt-[.5em] max-w-[15rem] text-sm leading-none text-black text-opacity-50"
      >
        Recuerde que solo puede seleccionar un rango de {{ maxPages }} páginas
      </p>
      <div class="mt-4 flex justify-end">
        <button
          class="regular-button"
          @click="onAccept"
        >
          Aceptar
        </button>
      </div>
    </div>
  </Modal>
</template>
