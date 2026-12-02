<template>
  <ModalBasic
    :open="open"
    :loading="loading"
    @close-modal="handleClose"
    :persistent="true"
  >
    <div
      ref="el"
      class="sticky top-0 left-0 mb-8 w-full max-w-full px-5"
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
        :index="tab"
      ></Tabs>
    </div>

    <div
      :class="{ hidden: tab !== 0 }"
      class="mx-5"
    >
      <GeneralData
        :parentIsOpen="open"
        @data-saved="handleGeneralDataSaved($event)"
        @update-estate="toggleLoading()"
        @close="handleClose"
      ></GeneralData>
    </div>

    <div
      :class="[tab == 1 ? 'block' : 'hidden']"
      class="mx-5"
    >
      <DublinForm
        v-if="actualEditionId != null"
        :parentIsOpen="open"
        :edition-id="actualEditionId!"
        :dublin-core="dublinData"
        @dublin-saved="handleDublinSaved($event)"
        @update-estate="toggleLoading()"
        @close="handleClose"
      ></DublinForm>
    </div>

    <div
      class="mx-5"
      :class="[tab == 2 ? 'block' : 'hidden']"
    >
      <MediaForm2
        v-if="actualEditionId != null"
        :edition-id="actualEditionId"
        @update="handleReloadBooks"
        @loading-change="loading = $event"
        @percentage-change="percentage = $event"
        @close="handleClose"
      ></MediaForm2>
    </div>
    <template
      #icon
      v-if="tab == 2"
    >
      <ProgressBar :percentage="percentage" />
    </template>
  </ModalBasic>
</template>

<script setup lang="ts">
  import { nextTick, ref, watch } from 'vue'
  import GeneralData from './sections/GeneralData.vue'
  import DublinForm from './DublinForm.vue'
  import ModalBasic from '@/common/ui/components/ModalBasic.vue'
  import MediaForm2 from './MediaForm2.vue'
  import Tabs from '../../common/ui/components/Tabs.vue'
  import { DublinFormDTO } from './models'
  import ProgressBar from './ProgressBar.vue'

  const props = defineProps<{
    open: boolean
  }>()

  const actualBookId = ref<number | null>(null)
  const actualEditionId = ref<number | null>(null)
  const actualDublinId = ref<number | null>(null)
  const dublinData = ref<DublinFormDTO | null>(null)
  const tab = ref<number>(0)
  const loading = ref(false)
  const el = ref<HTMLElement>()
  const el2 = ref<HTMLElement>()
  const percentage = ref<number>(0)

  const emit = defineEmits(['reload-books', 'close'])

  watch(
    () => props.open,
    (open) => {
      if (!open) {
        // Clear component
        actualBookId.value = null
        actualEditionId.value = null
        actualDublinId.value = null
        tab.value = 0
        loading.value = false
        scrollToTop()
      }
      dublinData.value = null
    }
  )

  const toggleLoading = () => {
    loading.value = !loading.value
  }

  const changeTab = async (index: number) => {
    if (actualBookId.value !== null) {
      tab.value = index
    } else {
      tab.value = 0
    }
    // tab.value = index
    await nextTick()
    scrollToTop()

    if (index > 1) {
      el2.value?.scrollTo({ left: el2.value?.scrollWidth, behavior: 'smooth' })
    }
  }

  const scrollToTop = () => {
    el.value?.parentElement?.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const tabIsAvailable = (index: number) => {
    if (actualBookId.value === null) {
      return index === 0
    }

    return true
  }

  const handleTabs = (index: number) => {
    changeTab(index)
  }

  // Callbacks
  const handleGeneralDataSaved = (event: any) => {
    actualBookId.value = event.bookId
    actualEditionId.value = event.editionId
    changeTab(1)
    emit('reload-books')
  }

  const handleReloadBooks = () => {
    emit('reload-books')
  }

  const handleDublinSaved = (event: DublinFormDTO) => {
    actualDublinId.value = event.id!
    dublinData.value = event
    changeTab(2)
  }

  const handleClose = () => {
    emit('close')
  }
</script>
