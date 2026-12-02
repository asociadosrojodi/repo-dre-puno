<script setup lang="ts">
  import ModalBasic from '@/common/ui/components/ModalBasic.vue'
  import { ref } from 'vue'
  import DashboardDetails from './DashboardDetails.vue'
  import DashboardMore from './DashboardMore.vue'
  import ListLoader from '@/common/ui/components/ListLoader.vue'

  const open = ref(false)
  const openTwo = ref(false)
  const loading = ref(false)
  const loadingTwo = ref(false)

  const props = defineProps<{
    dataTable?: {
      careerId?: number
      editionId?: number
      dbSource?: string
      name: string
      value: string | number
    }[]
    title: string
    label: string
    value: string
    templateLayout: boolean
    loader: boolean
  }>()

  const id = ref()
  const dbSource = ref()

  const setValues = (params: {
    careerId?: number
    editionId?: number
    dbSource?: string
  }) => {
    if (params.careerId) id.value = params.careerId
    else if (params.editionId) id.value = params.editionId
    dbSource.value = params.dbSource
    open.value = true
  }

  const setValuesMore = () => {
    openTwo.value = true
  }

  const change = (rowId: number) => {
    id.value = rowId
    openTwo.value = false
    open.value = true
  }
</script>

<template>
  <div
    v-if="loader"
    class="flex h-full flex-col rounded-xl border border-gray-300 p-5 text-center text-gray-500 shadow-lg"
  >
    <ListLoader :loading="loader"></ListLoader>
  </div>
  <div
    v-if="!loader"
    class="flex h-full flex-col rounded-xl border border-gray-300 p-5 text-center text-gray-500 shadow-lg"
  >
    <!-- Titulo -->
    <div class="flex justify-between">
      <div
        class="pb-3 text-left text-lg font-semibold after:block after:h-0.5 after:w-1/2 after:bg-blue-900"
      >
        {{ title }}
      </div>
      <div
        class="cursor-pointer text-right text-blue-500 underline"
        @click="setValuesMore()"
      >
        Ver todos
      </div>
    </div>

    <!-- Items -->
    <div
      v-for="item in dataTable"
      class="flex w-full cursor-pointer flex-row text-sm text-gray-500 hover:bg-blue-100"
      @click="
        setValues({
          careerId: item.careerId,
          editionId: item.editionId,
          dbSource: item.dbSource,
        })
      "
    >
      <div class="flex-[2] text-start">{{ item.name }}</div>
      <div class="flex-1 text-right">{{ item.value }} {{ label }}</div>
    </div>

    <div
      class="w-full py-6 text-center"
      v-if="dataTable?.length === 0"
    >
      [ No hay datos disponibles ]
    </div>
  </div>

  <!-- Modal de ver todos -->
  <ModalBasic
    :open="openTwo"
    :loading="loadingTwo"
    @close-modal="openTwo = false"
  >
    <!-- <DashboardMore
      :templateLayout="templateLayout"
      :value="value"
      @loading="loadingTwo = $event"
      @change="change($event)"
      :title="title"
      :open="openTwo"
    ></DashboardMore> -->
  </ModalBasic>

  <!-- Modal de detalles -->
  <ModalBasic
    :open="open"
    :loading="loading"
    @close-modal="open = false"
  >
    <!-- <DashboardDetails
      :templateLayout="templateLayout"
      :value="value"
      :id="id"
      :db-source="dbSource"
      @loading="loading = $event"
      :title="title"
      :open="open"
    ></DashboardDetails> -->
  </ModalBasic>
</template>
