<script setup lang="ts">
  import ModalBasic from '@/common/ui/components/ModalBasic.vue'
  import { ref } from 'vue'
  import DashboardDetails from './DashboardDetails.vue'
  import ListLoader from '@/common/ui/components/ListLoader.vue'

  const open = ref(false)
  const loading = ref(false)

  const props = defineProps<{
    dataTable?: {
      name: string
      value: string | number
      image: string
      editionId?: number
      dbSource?: string
    }[]
    title: string
    label: string
    value: string
    templateLayout: boolean
    loader: boolean
  }>()

  const editionId = ref()
  const dbSource = ref()

  const setValues = (
    edition: number | undefined,
    source: string | undefined
  ) => {
    editionId.value = edition
    dbSource.value = source
    open.value = true
  }

  const imageNotFounnd = (event: Event) => {
    const img = event.target as HTMLImageElement
    img.src = 'src/assets/book.svg'
  }
</script>

<template>
  <div
    v-if="loader"
    class="flex h-full w-full flex-col rounded-xl border border-gray-300 p-2 text-center text-gray-500 shadow-lg"
  >
    <ListLoader :loading="loader"></ListLoader>
  </div>
  <div
    v-if="!loader"
    class="flex h-full w-full flex-col rounded-xl border border-gray-300 p-2 text-center text-gray-500 shadow-lg"
  >
    <div class="mt-2 px-8 pb-3 text-left text-lg font-semibold">
      <div class="w-fit after:block after:h-0.5 after:w-1/2 after:bg-blue-900">
        {{ title }}
      </div>
    </div>
    <div class="myScroll ml-6 overflow-x-auto">
      <div class="flex h-[20rem] w-fit">
        <div
          class="w-full py-6 text-center"
          v-if="dataTable?.length === 0"
        >
          [ No hay datos disponibles ]
        </div>
        <div
          @click="setValues(item.editionId, item.dbSource)"
          class="h-full w-[10rem] cursor-pointer"
          v-for="item in dataTable"
        >
          <div class="flex h-[12rem] w-full">
            <img
              class="m-auto aspect-[3/4] h-full justify-self-center border"
              :src="item.image"
              alt=""
            />
          </div>
          <div
            class="test h-[3.5rem] max-w-full overflow-hidden text-ellipsis text-xs capitalize"
          >
            {{ item.name }}
          </div>
          <div class="flex h-[2rem]">
            <div
              class="m-auto rounded-3xl bg-blue-800 px-4 py-1 font-bold capitalize text-white"
            >
              {{ item.value }} {{ label }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  <ModalBasic
    :open="open"
    :loading="loading"
    @close-modal="open = false"
  >
    <!-- <DashboardDetails
      :templateLayout="templateLayout"
      :value="value"
      :id="editionId"
      :db-source="dbSource"
      @loading="loading = $event"
      :title="title"
      :open="open"
    ></DashboardDetails> -->
  </ModalBasic>
</template>
<style>
  /* ===== Scrollbar CSS ===== */
  /* Firefox */
  .myScroll {
    scrollbar-width: auto;
    scrollbar-color: #969696 #ffffff;
  }

  /* Chrome, Edge, and Safari */
  .myScroll::-webkit-scrollbar {
    height: 10px;
    width: 10px;
  }

  .myScroll::-webkit-scrollbar-track {
    background: #ffffff;
  }

  .myScroll::-webkit-scrollbar-thumb {
    background-color: #969696;
    border-radius: 10px;
    border: 3px solid #ffffff;
  }

  .test {
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
</style>
