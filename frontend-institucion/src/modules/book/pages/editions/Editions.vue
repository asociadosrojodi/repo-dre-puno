<template>
  <Overlay
    :loader="downloadSpinner"
    title="Cargando..."
  ></Overlay>
  <PageLayout
    v-if="!isLoading"
    :border="false"
    translate="no"
  >
    <template #title> 
        <button @click="$router.go(-1)" class="flex items-center pb-4">
          <i class="bi bi-arrow-left text-sm"></i> <span class="ml-2 text-xs">Volver</span>
        </button>
        <h1 class="text-4xl font-semibold">📚 {{ title }}</h1>
    </template>
    <template #actions>
      <Button @click="addEditionModalOpen = true"> Agregar </Button>
    </template>

    <SlimLayout>
      <div class="flex flex-col">
        <Item
          v-for="({ edition, show }, index) in editions"
          class="py-4"
          :class="{ 'border-t': index !== 0 }"
          :key="edition.id"
          :edition="edition"
          :show="show"
          @dropDownChange="handleDrodDownChange(index, $event)"
          @preview="previewModal(edition, index)"
          @delete="deleteEdition(edition.id)"
          @edit="setEditModal('general', edition)"
          @editDublinCore="setEditModal('dublin', edition)"
          @editQuotes="setEditModal('quote', edition)"
          @editMultimedia="setEditModal('multimedia', edition)"
          @download="download(edition)"
        ></Item>
      </div>
    </SlimLayout>
  </PageLayout>

  <div
    class="flex h-[calc(100vh-4rem)] w-full items-center justify-center"
    :class="{ hidden: !isLoading && !errorMessage }"
  >
    <ListLoader
      :loading="isLoading"
      :errorMessage="errorMessage"
      @try="getBookEditions()"
    ></ListLoader>
  </div>

  <ModalBasic
    :open="addEditionModalOpen"
    :loading="addLoading"
    @close-modal="addEditionModalOpen = false"
  >
    <AddEdition
      :book-id="bookId"
      @reload-edition="getBookEditions()"
      @update-state="addLoading = !addLoading"
      @close="addEditionModalOpen = false"
      v-if="addEditionModalOpen"
    ></AddEdition>
  </ModalBasic>

  <ModalBasic
    :loading="modalPreviewLoading"
    :open="previewBookModal"
    @close-modal="previewBookModal = false"
    :persistent="true"
  >
    <embed
      v-if="previewBookModal"
      :src="pdfBase64"
      width="100%"
      height="600"
    />
  </ModalBasic>

  <ModalBasic
    :open="openEditModal"
    :loading="editLoading"
    @close-modal="openEditModal = false"
    :persistent="true"
  >
    <EditEdition
      @update-state="editLoading = !editLoading"
      @update-percentage="percentage = $event"
      @reload-edition="getBookEditions()"
      @close="openEditModal = false"
      :data-id="editId!"
      :type-edit="editType"
      :file="fileId"
      :item="actualEdition!"
      v-if="openEditModal"
    >
    </EditEdition>
    <template
      #icon
      v-if="'multimedia' === editType"
    >
      <ProgressBar :percentage="percentage" />
    </template>
  </ModalBasic>
</template>

<script setup lang="ts">
  import { ref, onMounted } from 'vue'
  import domain from '../../domain'
  import { BookEditionsDTO, EditionDTO } from '../../models'
  import ModalBasic from '@/common/ui/components/ModalBasic.vue'
  import AddEdition from '../../modals/AddEdition.vue'
  import EditEdition from './EditEdition.vue'
  import Button from '@/common/ui/components/Button.vue'
  import { toastHandle } from '@/common/ui/services/toast.service'
  import { modalConfirmation } from '@/common/ui/services/modal.service'
  import ListLoader from '@/common/ui/components/ListLoader.vue'
  import { useRoute } from 'vue-router'
  import router from '@/router'
  import PageLayout from '@/common/ui/components/layout/PageLayout.vue'
  import SlimLayout from '@/common/ui/components/layout/SlimLayout.vue'
  import Item from './Item.vue'
  import { toastError } from '@/common/ui/services/toast.service'
  import Overlay from '@/common/ui/components/Overlay.vue'
  import ProgressBar from '../../../add-book/ProgressBar.vue'

  const book = ref<BookEditionsDTO>()

  const title = ref<string>('Indefinido')

  const pdfBase64 = ref<string>()
  const previewBookModal = ref<boolean>(false)
  const modalPreviewLoading = ref<boolean>()

  const editions = ref<{ show: boolean; edition: EditionDTO }[]>([])

  const bookId = ref<number>()
  const percentage = ref<number>(0)

  const addEditionModalOpen = ref(false)

  const editType = ref<string>('')

  const editId = ref<number | null>()

  const openEditModal = ref<boolean>(false)
  const addLoading = ref<boolean>(false)
  const editLoading = ref<boolean>(false)

  const fileId = ref<{ id: number; name: string } | null>(null)

  const actualEdition = ref<EditionDTO>()

  const isLoading = ref<boolean>(true)
  const errorMessage = ref<string | undefined>(undefined)
  const route = useRoute()
  const downloadSpinner = ref<boolean>(false)

  const handleDrodDownChange = (index: number, state: boolean) => {
    editions.value?.splice(index, 1, {
      ...editions.value![index],
      show: state,
    })
  }

  const download = async (edition: EditionDTO) => {
    downloadSpinner.value = true;
    try {
      const blob = await domain.downloadFile(edition?.id as number);
      const name = edition?.file?.file
        ?.replace('.png', '')
        .replace('.jpg', '')
        .replace('.jpeg', '')
        .replace('.webp', '')
        .replace('.gif', '');
      const fileName = `${name || edition?.id}.pdf`;
      const url = URL.createObjectURL(blob);
      const downloadLink = document.createElement('a');
      downloadLink.href = url;
      downloadLink.download = fileName;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
      URL.revokeObjectURL(url);
    } catch (error) {
      toastError(error instanceof Error ? error.message : 'Ocurrió un error');
    } finally {
      downloadSpinner.value = false;
    }
  };

  const previewModal = async (edition: EditionDTO, index: number) => {
    handleDrodDownChange(index, false);
    downloadSpinner.value = true;

    try {
      const blob = await domain.downloadFile(edition?.id as number);
      const blobUrl = URL.createObjectURL(blob);
      pdfBase64.value = blobUrl;
      previewBookModal.value = true;
    } catch (error) {
      toastError(error instanceof Error ? error.message : 'Ocurrió un error');
    } finally {
      downloadSpinner.value = false;
    }
  };

  const setEditModal = (type: string, edition: EditionDTO) => {
    actualEdition.value = edition
    editType.value = type
    editId.value = edition.id
    openEditModal.value = true
    fileId.value =
      edition.file == null
        ? null
        : { id: edition.file.id, name: edition.file.file }
  }

  const getBookEditions = () => {
    isLoading.value = true

    domain
      .getBookEditions(bookId.value!)
      .then((result) => {
        book.value = result.data
        title.value = result.data.title
        editions.value = result.data.editions.map((value) => {
          return { show: false, edition: value }
        })
      })
      .catch((error) => {
        errorMessage.value = error.message
      })
      .finally(() => {
        isLoading.value = false
        openEditModal.value = false
      })
  }

  const deleteEdition = async (editionId: number) => {
    const flag = await modalConfirmation({
      title: '¿Está seguro?',
      content: 'Esta acción es irreversible',
      type: 'warning',
    })

    if (!flag) return

    domain
      .deleteEdition(editionId)
      .then(() => {
        getBookEditions()
      })
      .catch((error) => {
        toastError(error.message)
      })

    toastHandle(async () => {
      const result = await domain.deleteEdition(editionId)

      getBookEditions()

      return result.message
    })
  }

  onMounted(() => {
    route.query.book
    const bookIdParam = +route.query.book!
    if (isNaN(bookIdParam)) {
      router.push({ name: 'Home' })
      return
    }
    bookId.value = bookIdParam
    getBookEditions()
  })
</script>
