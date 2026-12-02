<script setup lang="ts">
  import ModalPanelTile from '../../../components/modal-panel/ModalPanelTile.vue'
  import LoadingLayer from '../../../components/LoadingLayer.vue'
  import { PdfReaderBookmark } from '../../../models'
  import { onMounted, onUnmounted, ref, watch } from 'vue'
  import { timeSince } from '../../../core/time'
  import Dropdown from '../../../components/Dropdown.vue'
  import DropdownContent from '../../../components/dropdown/DropdownContent.vue'
  import DropdownOption from '../../../components/dropdown/DropdownOption.vue'
  import { clear } from 'console'

  const props = defineProps<{
    items: PdfReaderBookmark[] | null
  }>()

  const emit = defineEmits<{
    (e: 'remove', args: { id: number }): void
    (e: 'selection', bookmark: PdfReaderBookmark): void
  }>()

  // Refs
  const loading = ref(true)
  const dropdownsStates = ref(<boolean[]>[])
  const timeAgo = ref<string[]>([])

  // Vars
  let timeout: NodeJS.Timeout

  // Hooks
  onMounted(() => {
    refreshTimeAgo()
  })

  onUnmounted(() => {
    clearTimeout(timeout)
  })

  // Watch
  watch(
    () => props.items,
    (items) => {
      if (items !== null) {
        dropdownsStates.value = items.map(() => false)
        refreshTimeAgo()
        loading.value = false
      } else {
        loading.value = true
      }
    }
  )

  // Methods
  const refreshTimeAgo = () => {
    if (props.items) {
      timeAgo.value = props.items.map((value) => {
        return timeSince(value.createdAt)
      })
    }
    timeout = setTimeout(refreshTimeAgo, 1000 * 60)
  }

  const onRemove = (index: number) => {
    emit('remove', { id: props.items![index].id! })
    setDropdown(index, false)
  }

  const setDropdown = (index: number, open: boolean) => {
    dropdownsStates.value.splice(index, 1, open)
  }
</script>
<template>
  <LoadingLayer :loading="loading">
    <template v-if="items !== null">
      <div>{{ items.length }} marcadores agregados en el libro</div>
      <ModalPanelTile
        v-for="(item, index) in items"
        @click="emit('selection', item)"
        class="cursor-pointer select-none"
      >
        <template #icon>
          <i class="bi bi-bookmark-fill"></i>
        </template>
        <template #title> Página {{ item.pageNum }} </template>
        <template #description> Agregado hace {{ timeAgo[index] }} </template>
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
              <DropdownOption @click="onRemove(index)">
                <template #icon>
                  <i class="bi bi-trash"></i>
                </template>
                Eliminar
              </DropdownOption>
            </DropdownContent>
          </Dropdown>
        </template>
      </ModalPanelTile>
    </template>
  </LoadingLayer>
</template>
