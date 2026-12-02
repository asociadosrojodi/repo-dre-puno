<script setup lang="ts">
  import ImageField from '@/common/ui/components/image/ImageField.vue'
  import EmptyAvatar from '@/modules/app/pages/scaffold/components/EmptyAvatar.vue'
  import Button from '@/common/ui/components/Button.vue'
  import { ref } from 'vue'
  import repository from '../../repository'
  import { Environment } from '@/common/services/environment'
  import { computed } from '@vue/reactivity'

  const props = defineProps<{
    avatar?: string
  }>()

  const emit = defineEmits<{
    (e: 'update', avatar: string): void
  }>()

  const src = computed(() => {
    const value = props?.avatar
    if (value) {
      return Environment.getStorageUrl(value)
    }
    return undefined
  })

  // Refs
  const loading = ref(false)
  const openFileExplorerFn = ref<() => void>()

  // Methods
  const openFileExplorer = () => {
    const fn = openFileExplorerFn.value
    if (fn !== undefined) fn()
  }

  const handleInput = (file: File) => {
    loading.value = true
    repository
      .updateProfilePhoto(file)
      .then((result) => {
        emit('update', result.data)
      })
      .finally(() => {
        loading.value = false
      })
  }
</script>

<template>
  <div class="relative mx-auto w-2/3 sm:w-1/2">
    <ImageField
      :src="src ?? undefined"
      :loading="loading"
      shapeName="circle"
      :showButton="false"
      @laucherready="openFileExplorerFn = $event"
      @input="handleInput($event)"
    >
      <template #empty>
        <EmptyAvatar></EmptyAvatar>
      </template>
      <template #drag>
        <span>Drag and drop a new photo</span>
      </template>
    </ImageField>
    <Button
      v-if="!loading"
      class="absolute bottom-[7%] right-[7%] aspect-square rounded-full"
      @click="openFileExplorer()"
    >
      <i class="bi bi-pencil-fill text-white"></i>
    </Button>
  </div>
</template>
