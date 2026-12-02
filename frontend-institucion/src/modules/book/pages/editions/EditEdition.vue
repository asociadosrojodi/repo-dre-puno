<template>
  <!-- Container -->
  <div class="flex flex-col">
    <!-- Forms -->
    <div class="flex-1">
      <div
        class="mx-5"
        :class="typeEdit == 'general' ? 'block' : 'hidden'"
      >
        <GeneralEditionForm
          v-if="typeEdit == 'general'"
          @data-sent="generalDataSaved($event)"
          @reload-edition="reloadEdition()"
          @update-state="updateState()"
          @close="emit('close')"
          :book-id="undefined"
          :edition="fillGeneralData()"
        ></GeneralEditionForm>
      </div>

      <div
        class="mx-5"
        :class="typeEdit == 'dublin' ? 'block' : 'hidden'"
      >
        <DublinForm
          v-if="typeEdit == 'dublin'"
          @dublin-saved="updateData()"
          @update-state="updateState()"
          @close="emit('close')"
          :dublin-core="item.dublinCore"
          :parent-is-open="false"
          :edition-id="item.id"
        ></DublinForm>
      </div>

      <div
        class="mx-5"
        :class="typeEdit == 'multimedia' ? 'block' : 'hidden'"
      >
        <MediaForm2
          v-if="typeEdit == 'multimedia' && mediaFlag"
          :edition-id="item.id"
          :file="file"
          :front="item.file?.front!"
          @update="reloadEdition()"
          @loading-change="updateState()"
          @percentage-change="updatePercentage($event)"
          @close="emit('close')"
        ></MediaForm2>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
  import { ref, onMounted } from 'vue'
  import { EditionDTO } from '../../models'
  import BookDomain from '../../../add-book/domain'
  import { toastHandle } from '@/common/ui/services/toast.service'
  import DublinForm from '../../../add-book/DublinForm.vue'
  import GeneralEditionForm from '../../components/GeneralEditionForm.vue'
  import MediaForm2 from '@/modules/add-book/MediaForm2.vue'

  const editionId = ref<number | undefined>(undefined)

  const authors = ref<{ label: string; value: number }[]>()

  const generalAvailable = ref<boolean>(false)

  const mediaFlag = ref<boolean>(false)
  const modalOpenMediaForm2 = ref(false)

  const file = ref<{
    id: number
    file: File
  }>()

  const props = defineProps<{
    typeEdit: string
    file: { id: number; name: string } | null
    item: EditionDTO
  }>()

  const updateState = () => {
    emit('update-state', '')
  }

  const updatePercentage = (event: number) => {
    emit('update-percentage', event)
  }

  const updateData = () => {
    emit('reload-edition', '')
  }

  const reloadEdition = () => {
    emit('reload-edition', '')
  }

  const generalDataSaved = (event: any) => {
    editionId.value = event
  }

  const emit = defineEmits([
    'reload-edition',
    'close-modal',
    'update-state',
    'update-percentage',
    'close',
    'change-edition',
  ])

  const fillGeneralData = () => {
    generalAvailable.value = true
    return {
      id: props.item.id,
      numberEdition: props.item.numberEdition,
      isbn: props.item.isbn,
      numberPages: props.item.numberPages,
      editorial: props.item.editorial,
      authors: props.item.authors.map((v) => {
        return { label: '', value: v.id }
      }),
    }
  }

  const setForm = () => {
    toastHandle(async () => {
      const result = await BookDomain.getSelectOptions()
      authors.value = result.data.authors.map((v) => {
        return { label: `${v.lastname}, ${v.name}`, value: v.id }
      })
    })
  }

  onMounted(() => {
    console.log(props.file)
    if (props.file != null) {
      file.value = {
        id: props.file.id,
        file: new File([], props.file.name),
      }
    }
    mediaFlag.value = true
    setForm()
  })
</script>
