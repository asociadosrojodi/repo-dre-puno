<script setup lang="ts">
  import ModalBasic from '@/common/ui/components/ModalBasic.vue'
  import { onMounted, ref, watch } from 'vue'
  import DashboardDetails from './DashboardDetails.vue'
  import DashboardMore from './DashboardMore.vue'
  import ListLoader from '@/common/ui/components/ListLoader.vue'
import BarChart from './BarChart.vue'

  const open = ref(false)
  const openTwo = ref(false)
  const loading = ref(false)
  const loadingTwo = ref(false)
  const iconColors=['#F4511E','#5E35B1','#FF4081']
  const backgroundColors=['#FBE9E7','#EDE7F6','#FCE4EC']

  const props = defineProps<{
    templateLayout:boolean,
    dataTable?: {
      careerId?: number
      institutionId?: number
      editionId?: number
      dbSource?: string
      name: string
      value: string | number
      institutions: number
    }[]
    title: string
    label: string
    value: string
    loader: boolean
  }>()

  const id = ref()
  const dbSource = ref()
  const chartLabels=ref()
  const chartData=ref()
  const nameData= ref('')
  const setValues = (params: {
    careerId?: number
    institutionId?: number
    editionId?: number
    dbSource?: string
    name?: string
  }) => {
    if (params.careerId) id.value = params.careerId
    else if (params.institutionId) id.value = params.institutionId
    else if (params.editionId) id.value = params.editionId
    dbSource.value = params.dbSource
    open.value = true
    nameData.value = params.name!
  }

  const setValuesMore = () => {
    openTwo.value = true
  }

  const change = (data:{id:number,name:string}) => {
    id.value = data.id
    nameData.value = data.name
    openTwo.value = false
    open.value = true
  }
 watch(() => props.dataTable, (dataTable) => {
    if(dataTable){
      chartLabels.value=dataTable.map((item)=>item.name)
      chartData.value=dataTable.map((item)=>item.value)
    }
    console.log(chartLabels.value,chartData.value)
  })
</script>

<template>
  <div
    v-if="loader"
    class="flex h-full flex-col rounded-xl bg-white p-5 text-center text-gray-500 shadow-lg"
  >
    <ListLoader :loading="loader"></ListLoader>
  </div>

  <div
    v-if="!loader"
    class="flex h-full flex-col rounded-xl bg-white p-5 text-center text-gray-500 shadow-lg"
  >
    <!-- Titulo -->
    <div class="mt-2 px-8  text-left text-lg font-semibold">
      <div class="w-fit ">
        {{ title }}  <button class="info-button" @click="setValuesMore()">
          <i class="bi bi-info-circle"></i>
</button>
      </div>
    
    
</div>
<hr class="my-4 border-t border-gray-300">

    <!-- Items -->
     <div class="items-container" style="gap: 13px;
    display: grid;">
    <div
    style="gap: 7px;
    display: flex;"
      v-for="item,index in dataTable"
      class="flex w-full cursor-pointer flex-row text-sm text-gray-500 hover:bg-blue-100"
      @click="
        setValues({
          careerId: item.careerId,
          institutionId: item.institutionId,
          editionId: item.editionId,
          dbSource: item.dbSource,
          name: item.name
        })
      "
    >
    <div :style="{ borderRadius: '6px', background: backgroundColors[index], padding: '2px 10px', alignContent:'center' }">
    <i class="bi bi-journal-bookmark-fill" :style="{color:iconColors[index]}"></i>
    </div>
    <div class="flex-[2] text-container">
        <div class="flex-[2] text-start text-[13px]" style="color:#444050">{{ item.name }}</div>
        <div class="flex-[2] text-start text-[11px]">Asignado a {{item.institutions}} institutos</div>
    </div>
     
    <div class="flex-2 text-right font-medium">{{ item.value }} {{ label }}</div>

    </div>
</div>
<BarChart 
:labels="chartLabels" 
  :data="chartData"
   :loader="false" :title="'populares'"/>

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
    <DashboardMore
    :template-layout="templateLayout"
      :value="value"
      @loading="loadingTwo = $event"
      @change="change($event)"
      :title="title"
      :open="openTwo"
    ></DashboardMore>
  </ModalBasic> 

  <!-- Modal de detalles -->
   <ModalBasic
    :open="open"
    :loading="loading"
    @close-modal="open = false"
  >
    <DashboardDetails
    @close="open = false, openTwo = true"
    :show="true"
    :template-layout="templateLayout"
      :value="value"
      :id="id"
      :name="nameData"
      :db-source="dbSource"
      @loading="loading = $event"
      :title="title"
      :open="open"
    ></DashboardDetails>
  </ModalBasic> 
</template>
