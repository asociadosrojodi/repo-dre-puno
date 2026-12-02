<script setup lang="ts">
  import { computed, ref, toRaw } from 'vue'
  import ModalPanel from '../../components/ModalPanel.vue'
  import { PdfReaderContent } from '../../content'
  import { SearchResult } from '../../pdfjs/search'
  import SearchPanelTile from './search/SearchPanelTile.vue'

  const pageSize = 10

  // Props
  const props = defineProps<{
    open: boolean
    content: PdfReaderContent
    // textContent?: PageContent[]
  }>()

  // Refs
  const dataController = computed(() => toRaw(props.content))
  // const searchResults = ref<SearchResult[]>()
  let searchResults: SearchResult[] | undefined = undefined
  const paginatedResults = ref<SearchResult[]>()
  const totalResults = ref<number>()
  const inputEl = ref<HTMLElement>()
  // const el = ref<InstanceType<typeof ModalPanel>>()

  // Emit
  const emit = defineEmits<{
    (e: 'search', query: string): void
    (e: 'searchResultSelection', searchResult: SearchResult | undefined): void
    (e: 'close'): void
  }>()

  // Refs
  const inputValue = ref('')

  // Methods
  const submit = async () => {
    emit('search', inputValue.value)
    searchResults = await dataController.value.search(inputValue.value)
    paginatedResults.value = searchResults.slice(0, pageSize)
    totalResults.value = searchResults.length
    // TODO: is this still neccesary?
    dataController.value.partLoadEvent.subscribe(async () => {
      searchResults = await dataController.value.search(inputValue.value)
      paginatedResults.value = searchResults.slice(0, pageSize)
      totalResults.value = searchResults.length
    })
  }

  // Events
  const onOpen = () => {
    inputEl.value!.focus()
  }

  const onClose = () => {
    searchResults = undefined
    paginatedResults.value = undefined
    totalResults.value = undefined
    inputValue.value = ''
    emit('searchResultSelection', undefined)
    emit('search', inputValue.value)
  }

  // Dom events
  const onInput = (e: Event) => {
    inputValue.value = (<HTMLInputElement>e.target).value
  }
  const onKeypress = (event: KeyboardEvent) => {
    if (event.key !== 'Enter') return

    event.preventDefault()
    submit()
  }

  const onScroll = (event: Event) => {
    const el = event.target as HTMLElement
    const maxScrollPosition = el.scrollHeight - el.clientHeight
    if (el.scrollTop < maxScrollPosition) {
      return
    }

    // Bottom reached
    if (paginatedResults.value === undefined) return
    const currentLength = paginatedResults.value.length
    const totalLength = searchResults!.length
    if (currentLength < totalLength) {
      paginatedResults.value.push(
        ...searchResults!.slice(currentLength, currentLength + pageSize)
      )
    }
  }
</script>
<template>
  <ModalPanel
    no-padding
    :open="open"
    @close="emit('close')"
    @open-end="onOpen"
    @close-end="onClose"
    @scroll="onScroll"
  >
    <template #title> Buscar </template>

    <div class="flex p-4">
      <div class="flex-grow">
        <input
          ref="inputEl"
          class="w-full"
          type="text"
          placeholder="Palabra o frase"
          :value="inputValue"
          @input="onInput($event)"
          @keypress="onKeypress($event)"
        />
      </div>
      <button
        class="flex w-10 items-center justify-center bg-slate-600 text-white"
        @click="submit()"
      >
        <i class="bi bi-search"></i>
      </button>
    </div>
    <template v-if="paginatedResults">
      <div class="px-4">{{ totalResults }} resultados en el libro</div>
      <div class="grid grid-cols-1">
        <SearchPanelTile
          v-for="item in paginatedResults"
          class="cursor-pointer py-4 px-4"
          :search-result="item"
          :query="inputValue"
          @click="emit('searchResultSelection', item)"
        ></SearchPanelTile>
      </div>
    </template>
  </ModalPanel>
</template>
