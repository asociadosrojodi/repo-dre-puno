<script setup lang="ts">
  import ModalBasic from '@/common/ui/components/ModalBasic.vue'
  import { ref } from 'vue'
  import DashboardDetails from './DashboardDetails.vue'
  import ListLoader from '@/common/ui/components/ListLoader.vue'
  import DashboardMore from './DashboardMore.vue'
  const open = ref(false)
  const loading = ref(false)
  const openTwo = ref(false)
  const loadingTwo = ref(false)
  const props = defineProps<{
    dataTable?: {
      name: string
      value: string | number
      image: string
      editionId?: number
      dbSource?: string
      edition:number
      year:number
    }[]
    title: string
    label: string
    value: string
    loader: boolean
    templateLayout:boolean
  }>()
  const nameData= ref('')
  const getEditionSuffix = (edition: number) => {
    if (edition == 1) {
      return 'ra'
    } else if (edition == 2) {
      return 'da'
    } else if (edition == 3) {
      return 'ra'
    } else {
      return 'ta'
    }
  }
  const editionId = ref()
  const dbSource = ref()
  const id = ref()
  const setValues = (
    edition: number | undefined,
    source: string | undefined,
    name: string | undefined
  ) => {
    editionId.value = edition
    dbSource.value = source
    open.value = true
    nameData.value = name!
  }
  
  const setValuesMore = () => {
    openTwo.value = true
  }
  const change = (data:{id:number,name:string}) => {
    console.log("hola",props.dataTable)
    editionId.value = data.id
    nameData.value = data.name
    openTwo.value = false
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
    class="flex h-full w-full flex-col rounded-xl bg-white p-2 text-center text-gray-500 shadow-lg"
  >
    <ListLoader :loading="loader"></ListLoader>
  </div>
  <div
    v-if="!loader"
    class="flex h-full flex-col rounded-xl bg-white p-5 text-center text-gray-500 shadow-lg"
  >
    <div class="mt-2 px-8  text-left text-lg font-semibold">
      <div class="w-fit ">
        {{ title }}  <button class="info-button" @click="setValuesMore()">
          <i class="bi bi-info-circle"></i>
</button>
      </div>
    </div>
    <hr class="my-4 border-t border-gray-300">
    <div class="myScroll ml-6 overflow-x-auto">
      <div
        class="items-container"
        style="gap: 13px; display: grid"
      >
        <div
          style="gap: 7px; display: flex"
          v-for="(item, index) in dataTable"
          class="flex w-[full] cursor-pointer flex-row text-sm text-gray-500 hover:bg-blue-100"
          @click="setValues(item.editionId, item.dbSource,item.name)"
        >
          <div>
            <img
              class="m-auto aspect-[3/4] h-full w-[50px] justify-self-center border"
              :src="item.image"
              alt=""
            />
          </div>
          <div class="text-container flex-[2]">
            <div
              class="flex-[2] text-start text-[13px]"
              style="color: #444050"
            >
              {{ item.name }}
            </div>
            <div class="flex-[2] text-start text-[11px]">
              {{ item.edition }}{{ getEditionSuffix(item.edition) }} edición -
              {{ item.year }}
            </div>
          </div>

          <div
            class="flex-2 m-auto bg-gray-300 px-4 py-1 text-right font-medium font-light capitalize text-gray"
            style="border-radius: 10px;"
          >
            {{ item.value }} {{ label }}
          </div>
        </div>
      </div>
    </div>
  </div>
  <ModalBasic
    :open="openTwo"
    :loading="loadingTwo"
    @close-modal="openTwo = false"
  >
    <DashboardMore
    :template-layout="templateLayout"
      :value="value"
      @loading="loadingTwo = $event"
      @change="change($event)"
      :title="title"
      :open="openTwo"
    ></DashboardMore>
  </ModalBasic>
  <ModalBasic
    :open="open"
    :loading="loading"
    @close-modal="open = false"
  >
    <DashboardDetails
      :template-layout="templateLayout"
      @close="open = false, openTwo = true"
      :show="true"
      :value="value"
      :id="editionId"
      :db-source="dbSource"
      @loading="loading = $event"
      :title="title"
      :name="nameData"
      :open="open"
    ></DashboardDetails>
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
