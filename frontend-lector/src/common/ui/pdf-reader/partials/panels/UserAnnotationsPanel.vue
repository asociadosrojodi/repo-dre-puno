<script setup lang="ts">
  import { ref } from 'vue'
  import ModalPanel from '../../components/ModalPanel.vue'
  import { PdfReaderBookmark, PdfReaderCommentSet } from '../../models'
  import Bookmarks from './user-annotations/Bookmarks.vue'
  import Comments from './user-annotations/Comments.vue'

  // Props
  const props = defineProps<{
    open: boolean
    bookmarks: PdfReaderBookmark[] | null
    comments: PdfReaderCommentSet[] | null
  }>()

  // Refs
  const slidesEl = ref<HTMLElement>()
  const tab = ref(0)

  // Emit
  const emit = defineEmits<{
    (e: 'close'): void
    (e: 'remove-bookmark', args: { bookmarkId: number }): void
    (e: 'remove-comment', args: { commentId: number }): void
    (e: 'remove-page-comments', args: { pageNum: number }): void
    (e: 'bookmark-selection', bookmark: PdfReaderBookmark): void
  }>()

  // Methods
  const setTab = (index: number) => {
    tab.value = index
    const rect = slidesEl.value!.getBoundingClientRect()
    slidesEl.value!.scrollTo({ left: rect.width * tab.value })
  }

  // Events
  const onOpen = () => {}

  const onClose = () => {}
</script>
<template>
  <ModalPanel
    :open="open"
    @close="emit('close')"
    @open-end="onOpen"
    @close-end="onClose"
  >
    <template #title>
      <div class="flex h-full gap-4">
        <div
          v-for="(label, index) in ['Marcadores', 'Comentarios']"
          :key="label"
          class="flex cursor-pointer select-none items-center"
          :class="{
            'border-b-2 border-blue-500': index === tab,
          }"
          @click="setTab(index)"
        >
          <div>
            {{ label }}
          </div>
        </div>
      </div>
    </template>

    <div
      ref="slidesEl"
      class="slides min-h-full overflow-hidden"
    >
      <Bookmarks
        :items="bookmarks"
        class="min-h-full"
        @remove="emit('remove-bookmark', { bookmarkId: $event.id })"
        @selection="emit('bookmark-selection', $event)"
      ></Bookmarks>
      <Comments
        :items="comments"
        class="min-h-full"
        @remove="emit('remove-comment', { commentId: $event.id })"
        @remove-all="emit('remove-page-comments', $event)"
      ></Comments>
    </div>
  </ModalPanel>
</template>
