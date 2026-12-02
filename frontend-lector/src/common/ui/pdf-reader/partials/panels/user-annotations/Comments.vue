<script setup lang="ts">
  import { ref, watch } from 'vue'
  import Comment from '../../../components/Comment.vue'
  import Dropdown from '../../../components/Dropdown.vue'
  import DropdownContent from '../../../components/dropdown/DropdownContent.vue'
  import DropdownOption from '../../../components/dropdown/DropdownOption.vue'
  import LoadingLayer from '../../../components/LoadingLayer.vue'
  import ModalPanelTile from '../../../components/modal-panel/ModalPanelTile.vue'
  import { PdfReaderCommentSet } from '../../../models'

  // const emit = defineEmits<{
  //   (e: 'remove', args: { id: number }): void
  // }>()

  // const loading = computed(() => props.items === null)

  const props = defineProps<{
    items: PdfReaderCommentSet[] | null
  }>()

  const emit = defineEmits<{
    (e: 'remove', args: { id: number }): void
    (e: 'removeAll', args: { pageNum: number }): void
  }>()

  // Refs
  const loading = ref(true)
  const dropdownsStates = ref(<boolean[]>[])

  // Watch
  watch(
    () => props.items,
    (items) => {
      if (items !== null) {
        dropdownsStates.value = items.map(() => false)
        loading.value = false
      } else {
        loading.value = true
      }
    }
  )

  // Methods
  const onRemoveAll = (index: number) => {
    emit('removeAll', { pageNum: props.items![index].pageNum })
    setDropdown(index, false)
  }

  const setDropdown = (index: number, open: boolean) => {
    dropdownsStates.value.splice(index, 1, open)
  }
</script>
<template>
  <LoadingLayer :loading="loading">
    <template v-if="items !== null">
      <div>{{ items.length }} marcadores agregados a este libro</div>
      <ModalPanelTile v-for="({ pageNum, comments }, index) in items">
        <template #icon>
          <i class="bi bi-chat-left-text-fill"></i>
        </template>
        <template #title> Página {{ pageNum }} </template>
        <template #description> {{ comments.length }} comentarios </template>
        <template #actions>
          <Dropdown
            from-right
            :show="dropdownsStates[index]"
            @change="setDropdown(index, $event)"
          >
            <template #trigger>
              <button class="h-8 w-8">
                <i class="bi bi-three-dots-vertical icon-button"></i>
              </button>
            </template>
            <DropdownContent>
              <DropdownOption @click="onRemoveAll(index)">
                <template #icon>
                  <i class="bi bi-trash"></i>
                </template>
                Eliminar todos
              </DropdownOption>
            </DropdownContent>
          </Dropdown>
        </template>
        <Comment
          v-for="comment in comments"
          @remove="emit('remove', { id: comment.id })"
        >
          {{ comment.content }}
        </Comment>
      </ModalPanelTile>
    </template>
  </LoadingLayer>
</template>
