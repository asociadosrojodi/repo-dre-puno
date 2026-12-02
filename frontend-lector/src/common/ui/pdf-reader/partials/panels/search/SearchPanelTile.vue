<script setup lang="ts">
  import { onMounted, onUpdated, ref } from 'vue'
  import ModalPanelTile from '../../../components/modal-panel/ModalPanelTile.vue'
  import { hightlightText } from '../../../core/markjs'
  import { SearchResult } from '../../../pdfjs/search'

  const props = defineProps<{
    searchResult: SearchResult
    query: string
  }>()

  const textEl = ref<HTMLElement>()

  onMounted(() => {
    hightlight()
  })

  onUpdated(() => {
    hightlight()
  })

  const hightlight = () => {
    hightlightText(textEl.value!, {
      ranges: [
        {
          start: props.searchResult.queryIndex,
          length: props.query.length,
        },
      ],
    })
  }
</script>
<template>
  <ModalPanelTile no-padding>
    <template #icon>
      <i class="bi bi-search"></i>
    </template>
    <template #title> Página {{ searchResult.pageNum }} </template>
    <template #description>
      <div ref="textEl">
        {{ searchResult.pageItem }}
      </div>
    </template>
  </ModalPanelTile>
</template>
