<template>
  <div
    ref="el"
    class="sticky left-0 top-0 mb-8 w-full max-w-full px-5"
  >
    <Tabs
      @selected="handleTabs($event)"
      :tabs="
        ['Datos Generales', 'Esquema Dublin Core', 'Multimedia'].map(
          (tab, i) => ({
            label: tab,
            disabled: !tabIsAvailable(i),
          })
        )
      "
      :index="myTabSelected - 1"
    ></Tabs>
  </div>
  <div class="flex flex-col">
    <!-- Forms -->
    <div class="flex-1">
      <div
        class="mx-5"
        :class="myTabSelected == 1 ? 'block' : 'hidden'"
      >
        <GeneralEditionForm
          @data-sent="generalDataSaved($event)"
          @reload-edition="reloadEdition()"
          @update-state="updateState()"
          @close="emit('close')"
          :book-id="bookId"
          :edition="edition"
        ></GeneralEditionForm>
      </div>
      <div
        class="mx-5"
        :class="myTabSelected == 2 ? 'block' : 'hidden'"
      >
        <DublinForm
          v-if="actualEditionId != null"
          :dublin-core="dublin"
          :dublin-id="dublinId"
          :edition-id="actualEditionId!"
          @dublin-saved="dublinSaved($event)"
          @update-estate="updateState()"
          @close="emit('close')"
        ></DublinForm>
      </div>

      <div
        class="mx-5"
        :class="myTabSelected == 3 ? 'block' : 'hidden'"
      >
        <MediaForm2
          v-if="actualEditionId != null"
          :edition-id="actualEditionId"
          @update="reloadBooks()"
          @loading-change="updateState()"
          @close="emit('close')"
        ></MediaForm2>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
  import { ref, onMounted, onUnmounted } from 'vue'
  import domain from '../domain'

  import { CategoryDTO } from '../../Careers/models'
  import BookDomain from '../../add-book/domain'
  import { toastError, toastHandle } from '@/common/ui/services/toast.service'
  import Quote from '../../add-book/Quote.vue'
  import GeneralEditionForm from '../components/GeneralEditionForm.vue'
  import DublinForm from '../../add-book/DublinForm.vue'
  import Tabs from '@/common/ui/components/Tabs.vue'
  import MediaForm2 from '@/modules/add-book/MediaForm2.vue'
  import { DublinFormDTO, Edition, NewEditionDTO } from '../models'

  const actualDublinId = ref<number | null>(null)

  const actualEditionId = ref<number | null>(null)

  const myTabSelected = ref<number>(1)

  const editionId = ref<number | undefined>(undefined)

  const myAuthors = ref<CategoryDTO[]>([])

  const authors = ref<{ label: string; value: number }[]>()

  const edition = ref<Edition>()

  const dublin = ref<DublinFormDTO | null>(null)

  const dublinId = ref<number | null>(null)

  defineProps({
    bookId: Number,
  })

  const tabIsAvailable = (index: number) => {
    if (editionId.value === undefined) {
      return index === 0
    }

    return true
  }

  const emit = defineEmits([
    'reload-edition',
    'close-modal',
    'update-state',
    'close',
  ])

  const updateState = () => {
    emit('update-state', '')
  }

  const reloadBooks = () => {
    emit('reload-edition', '')
  }

  const reloadEdition = () => {
    emit('reload-edition', '')
  }

  const dublinSaved = (event: DublinFormDTO) => {
    actualDublinId.value = event.id!
    dublin.value = event
    dublinId.value = event.id!
    changeTab(3)
  }

  const generalDataSaved = (event: NewEditionDTO) => {
    console.log('Mi edicion es ', event)
    actualEditionId.value = event.id!
    editionId.value = event.id!
    edition.value = {
      id: event.id!,
      authors: [],
      editorial: '',
      isbn: '',
      numberEdition: 0,
      numberPages: 0,
    }
    changeTab(2)
  }

  const setForm = () => {
    toastHandle(async () => {
      const result = await BookDomain.getSelectOptions()

      authors.value = result.data.authors.map((v) => {
        return { label: `${v.lastname}, ${v.name}`, value: v.id }
      })
    })
  }

  const handleTabs = (index: number) => {
    if (actualEditionId.value != null) {
      changeTab(index + 1)
    }
  }

  const getAllSelectOptions = () => {
    toastHandle(async () => {
      const result = await domain.getSelectOptions()

      myAuthors.value = result.data.authors.map((value) => {
        return { id: value.id, name: `${value.lastname}, ${value.name}` }
      })
    })
  }

  const changeTab = (index: number) => {
    myTabSelected.value = index
  }

  onMounted(() => {
    setForm()
  })
</script>
