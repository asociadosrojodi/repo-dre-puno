<script setup lang="ts">
import { getStorageUrlExternal } from '@/common/services/environment'
import Button from '@/common/ui/components/Button.vue'
import domain from '../../../domain'
import { BookDetailsDTO } from '@/modules/book/models'
import { onMounted, onUnmounted, ref, watch } from 'vue'
import store from '@/common/store'
import router from '../../../../../router'
import CryptoService from '@/common/services/crypto'
import * as CryptoJS from 'crypto-js'
import Share from './modals/Share.vue'
import { toastError } from '@/common/ui/services/toast.service'
import Spinner from '@/common/ui/components/Spinner.vue'
const emit = defineEmits<{
  (e: 'updateFavorite', state: boolean): void
  (e: 'updateRate', state: number): void
}>()

const props = defineProps<{
  bookDetail?: BookDetailsDTO
}>()

const stars = ref<number>(3)
const starsFlag = ref<boolean>(false)
const isRate = ref<boolean>(false)
const speechState = ref<string>('stopped')
const showShare = ref<boolean>(false)

const convertToAudio = async () => {
  const text = `Título: ${props.bookDetail?.title}. Categoría:${props.bookDetail?.category.name
    }. ISBN:${convertISBNToString(
      props.bookDetail!.lastEdition.isbn
    )}. Editorial:${props.bookDetail?.lastEdition.editorial}. Edición:${props.bookDetail?.lastEdition.numberEdition
    }. Fecha:${props.bookDetail?.lastEdition.dublinCore.date
    }. Número de páginas:${props.bookDetail?.lastEdition.numberPages
    }. Descripción:${props.bookDetail?.lastEdition.dublinCore.description}.`
  // Check if Speech Synthesis is supported
  if ('speechSynthesis' in window) {
    const msg = new SpeechSynthesisUtterance()
    msg.voice = getVoice()
    msg.text = text
    msg.onend = () => {
      speechState.value = 'stopped'
    }
    window.speechSynthesis.speak(msg)
    speechState.value = 'playing'
  } else {
    // Speech Synthesis Not Supported
    alert("Sorry, your browser doesn't support text to speech!")
  }
}

const getVoice = () => {
  const voices = window.speechSynthesis.getVoices()
  if (voices.length === 0) {
    throw new Error('[SpeechSythesisController] No voice founded')
  }
  const spanishVoices = voices.filter(({ lang }) => lang.startsWith('es'))
  if (spanishVoices.length > 0) {
    let aux: SpeechSynthesisVoice | undefined

    // Edge
    aux = spanishVoices.find(({ lang }) => lang.endsWith('PE'))
    if (aux) return aux

    // Chrome
    aux = spanishVoices.find(({ lang }) => lang === 'es-US')
    if (aux) return aux

    // Firefox
    aux = spanishVoices.find(({ name }) => name === 'Spanish (Latin America)')
    if (aux) return aux

    return spanishVoices[0]
  }

  return voices[0]
}

const handleTextToSpeech = (state: string) => {
  switch (state) {
    case 'stop':
      window.speechSynthesis.cancel()
      speechState.value = 'stopped'
      break

    case 'pause':
      window.speechSynthesis.pause()
      speechState.value = 'paused'
      break

    case 'resume':
      window.speechSynthesis.resume()
      speechState.value = 'playing'
      break

    default:
      convertToAudio()
  }
}

const convertISBNToString = (isbn: string) => {
  if (isbn) {
    return isbn.split('').join('-')
  }
  return ''
}

const setBookRate = () => {
  stars.value = props.bookDetail?.lastEdition?.rating
    ? props.bookDetail?.lastEdition.rating
    : 0
  starsFlag.value = false
}

const handleFavorite = () => {
  domain
    .handleFavorite(
      {
        bookId: props.bookDetail?.id!,
        isAssigned: props.bookDetail?.isAssigned!,
      },
      props.bookDetail?.isFavorite!
    )
    .then(() => {
      emit('updateFavorite', !props.bookDetail?.isFavorite!)
    })
}

const imageNotFounnd = (event: Event) => {
  const img = event.target as HTMLImageElement
  img.src = '../../src/assets/book.svg'
  img.parentElement?.classList.add('h-[28rem]')
  img.classList.add(
    'absolute',
    'top-[50%]',
    'left-[50%]',
    'translate-x-[-50%]',
    'translate-y-[-50%]',
    'h-[6rem]',
    'w-[6rem]'
  )
}

const encrypObject = (params: { editionId: number; isAssigned: boolean }) => {
  const objectToString = JSON.stringify({ ...params })

  const userToken = store.getters.getToken

  // const encryp = instance.encryp(objectToString, userToken)
  const encryp = CryptoService.encrypt(
    CryptoJS.enc.Utf8.parse(objectToString),
    userToken
  )
  return encryp.toString(CryptoJS.enc.Base64)
}

const loading = ref<boolean>(false)

const readBook = async () => {
  const data = {
    editionId: props.bookDetail!.lastEdition.id,
    isAssigned: props.bookDetail!.isAssigned,
    uuid:props.bookDetail!.lastEdition.uuid
  }
  try {
    loading.value = true
    const checkfile = await domain.checkFileExists(
      data.editionId,
      data.isAssigned
    )
    if (!checkfile.data.data.exists) {
      toastError('el archivo no existe !!')
      return
    }
    await saveLastRead()

    setTimeout(async () => {
      const tokenString = encrypObject(data)
      await router.push({ name: 'BookReader', query: { token: tokenString } })
    }, 500);
  
  } catch (error) {
    toastError('el archivo no existe !!')
  } finally {
    loading.value = false
  
  }
}

const saveLastRead = async () => {
  const data = {
    editionId: props.bookDetail!.lastEdition.id,
    isAssigned: props.bookDetail!.isAssigned,
  }
  await domain.saveLastRead(data)
}

const rateBook = (rate: number) => {
  stars.value = rate
  domain
    .rateBook({
      editionId: props.bookDetail?.lastEdition.id!,
      assessment: rate,
      isAssigned: props.bookDetail?.isAssigned!,
    })
    .then(() => {
      emit('updateRate', rate)
    })
}

watch(
  () => props.bookDetail?.isAssigned,
  (show) => {
    setBookRate()
  }
)

onMounted(() => {
  if (window.speechSynthesis) window.speechSynthesis.cancel()
  console.log(props.bookDetail)
  setBookRate()

  window.addEventListener('blur', () => {
    handleTextToSpeech('pause')
  })
})

onUnmounted(() => {
  if (window.speechSynthesis) window.speechSynthesis.cancel()
})
</script>
<template>
  <div class="mb-20 flex flex-col-reverse gap-10 md:flex-row">
    <!-- data -->
    <div class="flex flex-1 flex-col text-sm font-normal leading-4 text-[#344563]">
      <div class="mb-3 text-2xl font-bold leading-8">
        {{ bookDetail?.title }}
      </div>
      <div class="mb-8">
        <label>
          Libro de
          {{ bookDetail?.lastEdition.authors[0].name }}
          {{ bookDetail?.lastEdition.authors[0].lastname }}</label>
      </div>
      <div class="mb-3">
        Categoría:
        <label class="font-bold">{{ bookDetail?.category.name }}</label>
      </div>
      <div class="mb-3">
        ISBN:
        <label class="font-bold">{{ bookDetail?.lastEdition.isbn }}</label>
      </div>
      <div class="mb-3">
        Editorial:
        <label class="font-bold">{{ bookDetail?.lastEdition.editorial }}</label>
      </div>
      <div class="mb-3">
        Edición:
        <label class="font-bold">{{
          bookDetail?.lastEdition.numberEdition
        }}</label>
      </div>
      <div class="mb-3">
        Fecha:
        <label class="font-bold">{{
          bookDetail?.lastEdition.dublinCore?.date
            ? bookDetail?.lastEdition.dublinCore.date
            : 'Desconocido'
        }}</label>
      </div>
      <div class="mb-8">
        #páginas:
        <label class="font-bold">{{
          bookDetail?.lastEdition.numberPages
        }}</label>
      </div>
      <div class="mb-16 text-sm leading-4">
        Compartir en:
        <div class="mt-5 flex flex-row gap-[1.125rem] text-2xl">
          <a :href="bookDetail?.lastEdition?.social_networks?.whatsapp" target="_blank">
            <i class="bi bi-whatsapp hover:text-selected-color"></i>
          </a>
          <a :href="bookDetail?.lastEdition?.social_networks?.twitter" target="_blank">
            <i class="bi bi-twitter hover:text-selected-color"></i>
          </a>
          <a :href="bookDetail?.lastEdition?.social_networks?.facebook" target="_blank">
            <i class="bi bi-facebook hover:text-selected-color"></i>
          </a>
        </div>
      </div>
      <div class="flex w-full flex-row gap-2 sm:w-[50%] sm:gap-10">
        <Button @click="readBook()" class="h-[3.125rem] flex-1 rounded-lg"
          :loading="loading"
        >
          <i class="bi bi-book mr-2 text-xl"></i> Leer
        </Button>
        
      </div>
    </div>
    <!-- cover -->
    <div class="flex-1">
      <div class="relative mx-auto max-w-[21rem] rounded-lg border shadow-lg shadow-zinc-400 md:mx-0">
        <!-- @error="imageNotFounnd($event)" -->
        <img @error="imageNotFounnd($event)" v-if="bookDetail?.lastEdition.front"
          class="aspect-[3/4] rounded-lg object-cover"
          :src="getStorageUrlExternal(bookDetail.lastEdition.front, bookDetail.isAssigned)!" :alt="bookDetail?.title" />
        <div v-else class="flex aspect-[3/4] items-center justify-center">
          <i class="bi bi-book text-[6rem] text-selected-color"></i>
        </div>
        <!-- Speech to text -->
        <div class="absolute top-[1rem] left-[1rem]">
          <div v-if="speechState === 'stopped'" class="flex-1">
            <Button @click="handleTextToSpeech('play')" outline class="flex h-[3.125rem] w-full rounded-lg bg-white">
              <i class="bi bi-play-fill text-xl"></i>
            </Button>
          </div>
          <div v-else class="flex-1">
            <Button outline multiline class="h-[3.125rem] w-full rounded-lg bg-white">
              <div class="grid w-full grid-cols-3">
                <div class="my-auto">
                  <i v-if="speechState === 'playing'" @click="handleTextToSpeech('pause')"
                    class="bi bi-pause-fill text-xl"></i>
                  <i v-else @click="handleTextToSpeech('resume')" class="bi bi-play-fill text-xl"></i>
                </div>
                <div class="my-auto text-center text-3xl font-light leading-none">
                  |
                </div>
                <div class="my-auto">
                  <i @click="handleTextToSpeech('stop')" class="bi bi-stop-fill text-xl"></i>
                </div>
              </div>
            </Button>
          </div>
        </div>
        <div class="absolute top-[1rem] right-[1rem] flex cursor-pointer flex-row">
          <i @click="handleFavorite()" :class="bookDetail?.isFavorite ? 'text-[#f7cb4d]' : 'text-zinc-400'"
            class="bi bi-star-fill aspect-square h-[2rem] rounded-full bg-white text-center text-[1.25rem] hover:shadow-xl hover:shadow-zinc-200"></i>
        </div>
      </div>
      <!-- Valoracion -->
      <div class="mx-auto flex w-fit flex-col md:mx-0">
        <div class="mx-auto mt-4 text-center text-sm text-[#344563] md:mx-0 md:text-left">
          Valora este libro
        </div>
        <div class="mx-auto">
          <button @click="rateBook(n)" class="mx-1 text-zinc-400" v-for="n in 5">
            <i :class="n <= stars ? 'text-[#f7cb4d]' : ''" class="bi bi-star-fill text-[1.25rem]"></i>
          </button>
        </div>
      </div>
    </div>
  </div>
  <Share :show="showShare" :book-id="bookDetail?.id" :is-assigned="bookDetail?.isAssigned" @close="showShare = false">
  </Share>
</template>
