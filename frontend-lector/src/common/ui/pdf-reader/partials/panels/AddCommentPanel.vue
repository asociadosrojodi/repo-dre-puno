<script setup lang="ts">
  import { ref, watch } from 'vue'
  import Comment from '../../components/Comment.vue'
  import LoadingLayer from '../../components/LoadingLayer.vue'
  import ModalPanel from '../../components/ModalPanel.vue'
  import { PdfReaderComment } from '../../models'

  // Props
  const props = defineProps<{
    open: boolean
    pageNum: number
    totalPages: number
    comments: PdfReaderComment[] | null
  }>()

  // Refs
  const input = ref<string>('')
  const selectEl = ref<HTMLSelectElement>()
  const localPageNum = ref(props.pageNum)

  // Emit
  const emit = defineEmits<{
    (e: 'close'): void
    (e: 'open', args: { pageNum: number }): void
    (e: 'add', args: { pageNum: number; content: string }): void
    (e: 'remove', args: { id: number }): void
  }>()

  // Watch
  watch(
    () => props.comments,
    () => (input.value = '')
  )
  watch(
    () => props.open,
    () => loadItems(props.pageNum)
  )

  // Methods
  const loadItems = (pageNum: number) => {
    localPageNum.value = pageNum
    emit('open', { pageNum: localPageNum.value })
  }

  // Events
  const onSubmit = () => {
    emit('add', { pageNum: localPageNum.value, content: input.value })
  }

  // Dom Events
  const onInput = (e: Event) => {
    input.value = (<HTMLInputElement>e.target).value
  }

  const onSelectInput = (e: Event) => {
    // console.log(e);
    localPageNum.value = (<HTMLSelectElement>e.target).selectedIndex + 1
    emit('open', { pageNum: localPageNum.value })
  }

  const onKeypress = (e: KeyboardEvent) => {
    if (e.key !== 'Enter' || e.shiftKey || input.value.length === 0) {
      return
    }
    e.preventDefault()
    onSubmit()
  }
</script>
<template>
  <ModalPanel
    :open="open"
    @close="emit('close')"
  >
    <template #title> Agregar comentario </template>

    <div class="flex min-h-full flex-col">
      <!-- <div>Página {{ selectedPageNum }}</div> -->
      <div class="flex">
        <label>Página</label>
        <select
          id="options"
          @input="onSelectInput($event)"
        >
          <option
            v-for="n in totalPages"
            :value="n"
            :selected="n === localPageNum"
          >
            {{ n }}
          </option>
        </select>
      </div>
      <!-- <div v-if="comments !== null">
        {{ comments.length }} comentarios agregados
      </div> -->
      <textarea
        class="pdf-reader-input mt-2 w-full"
        :value="input"
        @input="onInput($event)"
        @keypress="onKeypress"
        placeholder="Escribe tu comentario"
      ></textarea>
      <button
        class="regular-button mt-2 w-full"
        :disabled="input.length === 0"
        @click="onSubmit"
      >
        Agregar
      </button>

      <LoadingLayer
        :loading="comments === null"
        class="mt-4 flex-grow"
      >
        <template v-if="comments !== null">
          <div>{{ comments.length }} comentarios agregados</div>
          <Comment
            v-for="{ id, content } in comments"
            @remove="emit('remove', { id })"
          >
            {{ content }}
          </Comment>
        </template>
      </LoadingLayer>
    </div>
  </ModalPanel>
</template>

<style scoped>
  select {
    /* all: unset;

    padding: 0 8px; */

    padding: 0 32px 0 8px;
    outline: none;
    border: none;
    /* background-image: none; */
    background-color: transparent;
    -webkit-box-shadow: none;
    -moz-box-shadow: none;
    box-shadow: none;

    /* background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e");
    background-position: right 0.5rem center;
    background-repeat: no-repeat;
    background-size: 1.5em 1.5em; */

    /* @apply py-0 pl-2 pr-10; */
  }
</style>
