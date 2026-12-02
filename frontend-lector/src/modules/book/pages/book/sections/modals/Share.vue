<script setup lang="ts">
  import Button from '@/common/ui/components/Button.vue'
  import ModalBasic from '@/common/ui/components/ModalBasic.vue'
  import domain from '@/modules/book/domain'
  import { Metadata } from '@/modules/book/models'
  import { shadow } from 'pdfjs-dist'
  import { ref, watch, onMounted } from 'vue'

  const props = defineProps<{
    show: boolean
    bookId?: number
    isAssigned?: boolean
  }>()

  // const metadata = ref<Metadata>()
  const metadata = ref<any>()

  const loading = ref<boolean>()

  const emit = defineEmits(['close'])

  emit('close')

  watch(
    () => props.show,
    (value) => {
      if (value) {
        getMetadata()
      }
    }
  )

  const imageNotFounnd = () => {
    metadata.value!.image = null
  }

  const getMetadata = () => {
    loading.value = true
    domain
      .getMetadata({ bookId: props.bookId!, isAssigned: props.isAssigned! })
      .then((response) => {
        metadata.value = response.data
      })
      .finally(() => {
        loading.value = false
      })
  }
</script>
<template>
  <ModalBasic
    :loading="loading"
    :size="1"
    :open="show"
    @close-modal="emit('close')"
  >
    <div class="my-4 mx-4">
      <div class="text-center text-sm font-medium text-gray-500">
        {{ metadata?.title }}
      </div>
      <div class="my-4 w-full border-b-[1px] border-gray-300"></div>
      <div class="flex flex-row text-gray-500">
        <a
          href="htps://arequipa.biblioteca-latina.com/book=2949"
          class="mr-4 flex-1 rounded-lg border border-gray-300 p-2 text-sm hover:text-blue-400"
        >
          htps://arequipa.biblioteca-latina.com/book=2949
        </a>
        <i
          class="bi bi-clipboard my-auto cursor-pointer hover:text-blue-400"
        ></i>
      </div>
      <!-- <div>
        <Button>Acceder</Button>
        <Button>Contactar</Button>
      </div> -->
    </div>
  </ModalBasic>
</template>
