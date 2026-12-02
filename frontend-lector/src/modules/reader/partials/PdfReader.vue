<script setup lang="ts">
  import { useRoute } from 'vue-router'
  import PdfReader from '../../../common/ui/pdf-reader/PdfReader.vue'
  import { onMounted, onUnmounted, ref, toRaw } from 'vue'
  import CryptoService from '@/common/services/crypto'
  import domain from '../domain'
  import {
    PdfReaderBookmark,
    PdfReaderComment,
    PdfReaderCommentSet,
    PdfReaderQuote,
  } from '@/common/ui/pdf-reader/models'
  import router from '@/router'
  import { PdfReaderContent } from '@/common/ui/pdf-reader/content'
  import * as CryptoJS from 'crypto-js'
  import { FlutterWebView } from '../../shared/flutter-webview'
  import { PdfReaderSpeechSynthesizer } from '@/common/ui/pdf-reader/core/synth'
  import { SpeechSythesizer } from '@/common/ui/speech-synthesizer'
  import { FlutterSpeechSynthesizer } from '../../shared/flutter-speech-synthesizer'
  import { downloadArrayBuffer } from '@/common/ui/pdf-reader/core/dom'
  import { FileService } from '@/common/services/file'
import { getEncryptedDataBook } from '../utils/data-encrypt'

  defineProps<{
    height: string
  }>()

  const route = useRoute()

  // Refs
  const dataController = ref<PdfReaderContent>()
  const title = ref<string>()
  const printable = ref<boolean>(false)
  const bookmarks = ref<Array<PdfReaderBookmark> | null>(null)
  const comments = ref<Array<PdfReaderCommentSet> | null>(null)
  const currentPageComments = ref<Array<PdfReaderComment> | null>(null)
  const quotes = ref<PdfReaderQuote[] | null>(null)
  const speechSynthesizer = ref<PdfReaderSpeechSynthesizer>()

 
  let pageNumber = 1
  let editionId = 0
  let bookUuid = ""
  let isAssigned = false
  let totalPages = 0

  let allowRequests = true
  let firstTime = true
  let numberOfParts = 0

  const downloadedParts: number[] = []

  onMounted(async () => {
    var token = route.query['token']
    if (!token) return router.push('/')
    token = token.toString()

    SpeechSythesizer.isAvailable().then((isAvailable) => {
      if (isAvailable) {
        speechSynthesizer.value = new SpeechSythesizer()
      } else if (FlutterSpeechSynthesizer.isAvailable) {
        speechSynthesizer.value = new FlutterSpeechSynthesizer()
      }
    })

    const data = getEncryptedDataBook(token)

    editionId = data.editionId
    isAssigned = data.isAssigned
    bookUuid = data.uuid.replace('migrate/', '')
      .replace('document/', '')
      .replace('.pdf', '');

    await getBookInfo()

    numberOfParts = toRaw(dataController.value!).getNumberOfParts()

    for (let i = 0; i < 1; i++) {
      if (!allowRequests) break
      if (!downloadedParts.includes(i)) {
        await getBookPart(i)
      }
    }

    await getAllBookmarks()
    await getText()

    firstTime = false
  })

  onUnmounted(() => {
    allowRequests = false
  })

  // Methods
  const partSize = 2

  
  const getNextBookPart = async (index:number) => {
    if (downloadedParts.includes(index)) return
    const nextPart = calculatePagePart(index, numberOfParts, partSize)
    if (nextPart > numberOfParts) return
    await getBookPart(index)
  }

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

  const getText = async () => {
    const { data } = await domain.getAllTextOfBook({
      editionId,
      isAssigned,
    })
    const pagesContent: string[] = []
    for (let i = 1; i <= dataController.value!.totalPages; i++) {
      let pageContent = ''
      const index = data.findIndex((item) => item.pageIndex === i)
      if (index !== -1) {
        pageContent = data.splice(index, 1)[0].formattedContent
      }
      pagesContent.push(pageContent)
    }
    toRaw(dataController.value)!.loadText(pagesContent)
  }

  const getBookPart = async (index: number) => {
    const controller = toRaw(dataController.value!)
    const { startPage, endPage } = controller.getPart(index)
    try {
      const { data } = await domain.getPeerPartsBookBase64({
        bookUuid,
        isAssigned,
        from: startPage,
        to: endPage,
      })
      let aux = index
      for (let i = 0; i < data.length; i++) {
        if (downloadedParts.includes(aux)) {
          continue
        }
        const binary = FileService.base64ToUint8Array(data[i])
        controller.loadPart(aux, binary)
        downloadedParts.push(aux)
        aux++
      }

    } catch (error) {
      console.error('Error getting book part', error)
    }
  }

  const getQuotes = async () => {
    quotes.value = null
    const result = await domain.getQuotes({ editionId, isAssigned })
    quotes.value = result.data
  }

  const printFunction = async (
    editionId: number,
    startPageNum: number,
    endPageNum: number
  ) => {
    await domain
      .encryptedBook2(editionId, isAssigned, startPageNum, endPageNum)
      .then((result) => {
        console.log('printFunction', result.data.base64)
        const binary = CryptoService.decrypt(
          CryptoJS.enc.Base64.parse(result.data.base64),
          result.data.publicKey
        )
        if (FlutterWebView.isAvailable) {
          FlutterWebView.callHandler('downloadPdfExtract', [
            binary.toString(CryptoJS.enc.Base64),
          ])
          return
        }

        downloadArrayBuffer({
          arrayBuffer: CryptoService.wordArrayToUint8Array(binary),
          filename: 'extract.pdf',
          mimeType: 'application/pdf',
        })
      })
  }

  const getPartsByRange = async (range: {
    minRange: number
    maxRange: number
  }) => {
    for (let i = range.minRange; i <= range.maxRange; i++) {
      if (!downloadedParts.includes(i)) {
        await getBookPart(i)
      }
    }
  }

  // Bookmarks
  const getAllBookmarks = async () => {
    bookmarks.value = null
    const result = await domain.getAllBookmarks({
      editionId,
      isAssigned,
    })
    bookmarks.value = result.data.viewBookmarks
      .map((value) => ({
        id: value.id,
        pageNum: value.numberPage,
        createdAt: new Date(value.createdAt),
      }))
      .sort((a, b) => (a.createdAt.getTime() < b.createdAt.getTime() ? 1 : -1))
  }

  const createBookmark = async (args: { pageNum: number }) => {
    if (bookmarks.value === null) {
      await getAllBookmarks()
    }
    const b = bookmarks.value!.find((b) => b.pageNum === args.pageNum)
    if (b !== undefined) {
      window.alert('Esta página ya tiene un marcador')
      return
    }

    await domain.createBookmark({
      editionId,
      isAssigned,
      pageNumber: args.pageNum,
    })

    await getAllBookmarks()
  }

  const removeBookmark = async (id: number) => {
    bookmarks.value = null
    await domain.deleteBookmark({ id })
    await getAllBookmarks()
  }

  // Comments
  const getAllComments = async () => {
    comments.value = null
    const result = await domain.getAllComments({ editionId, isAssigned })
    comments.value = result.data.viewComments.map(
      ({ numberPage, comments }) => ({
        pageNum: numberPage,
        comments: comments.map(({ id, comment }) => ({ id, content: comment })),
      })
    )
  }

  const getAllCommentsOfPage = async (pageNum: number) => {
    currentPageComments.value = null
    const result = await domain.getAllCommentsOfPage({
      pageNumber: pageNum,
      editionId,
      isAssigned,
    })
    currentPageComments.value = result.data.viewComments.map((value) => ({
      id: value.id,
      content: value.comment,
    }))
  }

  const createComment = async (args: { pageNum: number; content: string }) => {
    currentPageComments.value = null
    await domain.createComment({
      editionId,
      isAssigned,
      pageNumber: args.pageNum,
      comment: args.content,
    })
    await getAllCommentsOfPage(args.pageNum)
  }

  const removeComment = async (id: number) => {
    comments.value = null
    currentPageComments.value = null
    await domain.deleteComment({ id })
    await getAllComments()
    await getAllCommentsOfPage(pageNumber)
  }

  const removePageComments = async (pageNum: number) => {
    comments.value = null
    await domain.deletePageComments({
      numberPage: pageNum,
      editionId,
      isAssigned,
    })
    await getAllComments()
    await getAllCommentsOfPage(pageNumber)
  }

  // Events
  const onFirstRendering = () => {
    if (FlutterWebView.isAvailable) {
      FlutterWebView.callHandler('firstRendering', [])
    }
  }

  let timer: NodeJS.Timeout | null = null
  const onPageNumChange = async (pageNum: number) => {
    if (timer !== null) {
      clearTimeout(timer)
    }
    timer = setTimeout(() => {
      aux(pageNum)
      timer = null
    }, 200)
  }

  const aux = async (pageNum: number) => {
    pageNumber = pageNum

    if (!firstTime) {
      const minRange = calculatePagePart(pageNum, numberOfParts, partSize)
      const range = {
        minRange,
        maxRange: minRange,
      }
      await getPartsByRange(range)
      await getNextBookPart(range.minRange + 1)
    }
  }

  function calculatePagePart(
    pageNumber: number,
    numberOfParts: number,
    partSize: number
  ): number {
    if (pageNumber < 0) {
      throw new Error('Invalid page number')
    }

    const partIndex = Math.floor(pageNumber / partSize)

    if (partIndex < 0 || partIndex >= numberOfParts) {
      throw new Error('Page out of range')
    }

    return partIndex
  }

  const onUserAnnotationsOpen = async () => {
    await getAllBookmarks()
    await getAllComments()
  }

  const onCreateComment = async (args: {
    pageNum: number
    content: string
  }) => {
    await createComment(args)
  }

  const onAddCommentOpen = async ({ pageNum }: { pageNum: number }) => {
    await getAllCommentsOfPage(pageNum)
  }

  const onCreateBookmark = async (args: { pageNum: number }) => {
    await createBookmark(args)
  }

  const onRemoveBookmark = async (args: { bookmarkId: number }) => {
    await removeBookmark(args.bookmarkId)
  }

  const onRemoveComment = async (args: { commentId: number }) => {
    await removeComment(args.commentId)
  }

  const onRemovePageComments = async (params: { pageNum: number }) => {
    await removePageComments(params.pageNum)
  }

  const onQuotesOpen = async () => {
    await getQuotes()
  }

  const onPageNumberSelection = (event: { pageNumber: number }) => {
    event.pageNumber
  }
</script>

<template>
  <PdfReader 
    :printable="printable"
    :printFunction="printFunction"
    :style="{ height: height }"
    :content="dataController!"
    :title="title"
    :editionId="editionId"
    :bookmarks="bookmarks"
    :comments="comments"
    :currentPageComments="currentPageComments"
    :quotes="quotes"
    :speechSynthesizer="speechSynthesizer"
    @pageNumChange="onPageNumChange($event)"
    @userAnnotationsOpen="onUserAnnotationsOpen()"
    @setBookmark="onCreateBookmark($event)"
    @removeBookmark="onRemoveBookmark($event)"
    @addCommentOpen="onAddCommentOpen($event)"
    @addComment="onCreateComment($event)"
    @removeComment="onRemoveComment($event)"
    @removePageComments="onRemovePageComments($event)"
    @quotesOpen="onQuotesOpen()"
    @firstRendering="onFirstRendering"
  ></PdfReader>
</template>
