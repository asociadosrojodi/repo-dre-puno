<script setup lang="ts">
  import { onMounted, ref, toRaw, watch } from 'vue'
  import Dropdown from '../components/Dropdown.vue'
  import DropdownContent from '../components/dropdown/DropdownContent.vue'
  import DropdownOption from '../components/dropdown/DropdownOption.vue'
  import { PdfReaderContent } from '../content'
  import store from '@/common/store'
  import { ReaderModeTypeEnum } from '@/common/store/models'
  import domain from '@/modules/settings/domain'

  const props = defineProps<{
    printable?: boolean
    isPortrait: boolean
    content?: PdfReaderContent
    speechTextAvailable: boolean
    bookmarksAreEnabled: boolean
    annotationsEnabled?: boolean
    commentsEnabled?: boolean
    quoteEnabled?: boolean
  }>()

  const emit = defineEmits<{
    (e: 'search'): void
    (e: 'fullscreen'): void
    (e: 'userAnnotations'): void
    (e: 'addComment'): void
    (e: 'addBookmark'): void
    (e: 'speech'): void
    (e: 'print'): void
    (e: 'quotes'): void
  }>()

  const show = ref(false)

  const canSearch = ref(false)

  const selectedOption = ref<ReaderModeTypeEnum>(store.state.modeReadBook)
  const showPdfReader = ref(false)
  const modeOptions = ref<{ value: ReaderModeTypeEnum; label: string }[]>([])

  const updateModeOptions = () => {
    modeOptions.value = showPdfReader.value
      ? [
          { value: ReaderModeTypeEnum.light, label: 'Modo Libro light' },
          { value: ReaderModeTypeEnum.pdf, label: 'Modo PDF' },
          { value: ReaderModeTypeEnum.visor, label: 'Modo libro' },
          { value: ReaderModeTypeEnum.text, label: 'Modo texto' },
        ]
      : [
          { value: ReaderModeTypeEnum.light, label: 'Modo Libro light' },
          { value: ReaderModeTypeEnum.visor, label: 'Modo libro' },
          // { value: ReaderModeTypeEnum.text, label: 'Modo texto' },
        ]
  }
  watch(showPdfReader, updateModeOptions, { immediate: true })
  const emitChange = () => {
    store.commit('setModeReadBook', selectedOption.value)
  }
  onMounted(async () => {
    // canSearch.value = await toRaw(props.PdfReaderContent).hasText()
    domain.getShowPdfReader().then((value) => {
      showPdfReader.value = value.data
    })
    if (!props.content || props.content === undefined) return
    toRaw(props.content).partLoadEvent.subscribe(async () => {
      canSearch.value = await toRaw(props.content!).hasText()
    })
  })
</script>
<template>
  <div
    class="flex items-center bg-white px-4"
    style="z-index: 100"
  >
    <div class="relative h-full flex-grow">
      <div class="absolute inset-0 flex items-center">
        <h1 class="w-full overflow-hidden text-ellipsis whitespace-nowrap">
          <slot name="title"></slot>
        </h1>
      </div>
    </div>
    <div
      class="flex gap-2"
      v-if="!isPortrait"
    >
      <div>
        <select
          v-model="selectedOption"
          id="select"
          name="select"
          class="block w-36 cursor-pointer rounded-md border border-none bg-white py-2 px-3 shadow-sm hover:shadow-md focus:border-transparent focus:outline-none focus:ring-2 focus:ring-blue-500 sm:text-sm"
          @change="emitChange()"
        >
          <option
            class="cursor-pointer"
            v-for="option in modeOptions"
            :key="option.value"
            :value="option.value"
          >
            {{ option.label }}
          </option>
        </select>
      </div>
      <button
        @click="emit('fullscreen')"
        title="Pantalla completa"
      >
        <i class="bi icon-button bi-fullscreen"></i>
      </button>
      <button
        v-if="canSearch"
        :class="{ 'pointer-events-none opacity-50': !canSearch }"
        @click="emit('search')"
        title="Búsqueda"
      >
        <i class="bi bi-search icon-button"></i>
      </button>
      <button
        v-if="speechTextAvailable"
        :class="{ 'pointer-events-none opacity-50': !speechTextAvailable }"
        @click="emit('speech')"
        title="Leer en voz alta"
      >
        <i class="bi bi-play-circle icon-button"></i>
      </button>
      <button
        v-if="printable"
        :class="{ 'pointer-events-none opacity-50': !printable }"
        @click="emit('print')"
        title="Imprimir"
      >
        <i class="bi bi-printer icon-button"></i>
      </button>
      <button
        v-if="annotationsEnabled"
        title="Anotaciones"
        @click="emit('userAnnotations')"
      >
        <i class="bi bi-layout-sidebar icon-button"></i>
      </button>
      <button
        v-if="bookmarksAreEnabled"
        title="Marcador"
        :class="{ 'pointer-events-none opacity-50': !bookmarksAreEnabled }"
        @click="emit('addBookmark')"
      >
        <i class="bi bi-bookmark icon-button"></i>
      </button>
      <button
        v-if="commentsEnabled"
        title="Agregar comentario"
        @click="emit('addComment')"
      >
        <i class="bi bi-chat-left icon-button"></i>
      </button>
      <button
        v-if="quoteEnabled"
        title="Citas"
        @click="emit('quotes')"
      >
        <i class="bi bi-quote icon-button"></i>
      </button>
    </div>
    <div v-else>
      <Dropdown
        from-right
        :show="show"
        @change="show = $event"
      >
        <template #trigger>
          <i class="bi bi-three-dots-vertical icon-button"></i>
        </template>
        <DropdownContent
          @click="show = false"
          class="min-w-60"
        >
          <DropdownOption @click="emit('fullscreen')">
            <template #icon>
              <i class="bi-fullscreen"></i>
            </template>
            Pantalla completa
          </DropdownOption>
          <DropdownOption
            :class="{ 'pointer-events-none opacity-50': !canSearch }"
            @click="emit('search')"
          >
            <template #icon>
              <i class="bi bi-search"></i>
            </template>
            Buscar
          </DropdownOption>
          <DropdownOption
            :class="{ 'pointer-events-none opacity-50': !speechTextAvailable }"
            @click="emit('speech')"
          >
            <template #icon>
              <i class="bi bi-play-circle"></i>
            </template>
            Escuchar
          </DropdownOption>
          <DropdownOption @click="emit('print')">
            <template #icon>
              <i class="bi bi-printer"></i>
            </template>
            Print
          </DropdownOption>
          <DropdownOption @click="emit('userAnnotations')">
            <template #icon>
              <i class="bi bi-layout-sidebar"></i>
            </template>
            Anotaciones
          </DropdownOption>
          <DropdownOption
            :class="{ 'pointer-events-none opacity-50': !bookmarksAreEnabled }"
            @click="emit('addBookmark')"
          >
            <template #icon>
              <i class="bi bi-bookmark"></i>
            </template>
            Añadir bookmark
          </DropdownOption>
          <DropdownOption @click="emit('addComment')">
            <template #icon>
              <i class="bi bi-chat-left"></i>
            </template>
            Añadir comentario
          </DropdownOption>
          <DropdownOption @click="emit('quotes')">
            <template #icon>
              <i class="bi bi-quote"></i>
            </template>
            Citas
          </DropdownOption>
        </DropdownContent>
      </Dropdown>
    </div>
  </div>
</template>
