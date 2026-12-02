<script setup lang="ts">
  import ListLoader from '@/common/ui/components/ListLoader.vue'
  import { ref, watch } from 'vue'
  import ModalBasic from '@/common/ui/components/ModalBasic.vue'
  import DashboardMore from './DashboardMore.vue'
  import DashboardDetails from './DashboardDetails.vue'
  const open = ref(false)
  const openTwo = ref(false)
  const loading = ref(false)
  const loadingTwo = ref(false)
  const props = defineProps<{
    labels: string[]
    data: number[]
    general: { careerId: number; name: string; value: number }[]
    title: string
    loader: boolean
    value: string
    templateLayout: boolean
  }>()
  const name= ref('')
  const id = ref()
  const change = (data:{id:number,name:string}) => {
    id.value = data.id
    name.value = data.name
    openTwo.value = false
    open.value = true
  }
  const dbSource = ref()
  const series = ref(props.data)
  const generalData= ref(props.general)
  const setValuesMore = () => {
    openTwo.value = true
  }

  const options = ref({
      chart: {
        id: 'vuechart-example1',
        type: 'donut',
    options:{
      animation: false,
        responsive: true,
        maintainAspectRatio: false,
    }
      },
      labels: props.labels,
      legend: {
        position: 'bottom' 
      },
      dataLabels: {
        enabled: false 
      },
      responsive: [{
        breakpoint: 480,
        options: {
          chart: {
            width: 200
          },
          legend: {
            position: 'bottom' 
          }
        }
      }]
    })
    
  watch(()=> props.general, (newData) => {
    generalData.value = newData
  })
  
  watch(() => props.data, (newData) => {
    series.value = newData
  })
  watch(() => props.labels, (newLoader) => {
    options.value = {
      chart: {
        id: 'vuechart-example',
        type: 'donut',
    options:{
      animation: false, // Desactiva la animación
        responsive: true,
        maintainAspectRatio: false,
    }
      },
      labels: props.labels,
      legend: {
        position: 'bottom' 
      },
      dataLabels: {
        enabled: false 
      },
      responsive: [{
        breakpoint: 480,
        options: {
          chart: {
            width: 200
          },
          legend: {
            position: 'bottom' 
          }
        }
      }]
    }
  })

  
</script>

<template>
  <div
    v-if="loader"
    class="flex h-full flex-col rounded-xl p-2 px-8 text-center text-gray-500 shadow-lg bg-white"
  >
    <ListLoader :loading="loader"></ListLoader>
  </div>
  <div
    v-if="!loader"
    class="flex h-full flex-col rounded-xl p-2 px-8 text-center text-gray-500 shadow-lg bg-white"
  >
    <div class="mt-2  text-left text-md font-semibold text-[16px]">
      <div class="w-fit" style="
    gap: 4px;
    align-items: center;
    display: flex;
    justify-content: left;
">
        {{ title }} {{  }}
        <button class="info-button" @click="setValuesMore()">
          <i class="bi bi-info-circle"></i>
</button>
      </div>
    </div>
    <hr class="my-4 border-t border-gray-300">
    <div class="chart-container">
      <apexchart
        height="100%"
        width="100%"
        type="donut"
        :options="options"
        :series="series"
      ></apexchart>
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
    :show="true"
    :template-layout="templateLayout"
      :value="value"
      :id="id"
      @close="open = false, openTwo = true"
      :name="name"
      :db-source="dbSource"
      @loading="loading = $event"
      :title="title"
      :open="open"
    ></DashboardDetails>
  </ModalBasic>
</template>
<style >


.apexcharts-legend-series{
    padding: 2px 5px 2px 5px;
    box-shadow: 0 2px 2px 0 rgb(0 0 0 / 0.1);
    border-radius: 10px;
}
.chart-container {
  width: 100%;
  height: 400px; 
  display: flex;
  justify-content: center;
  align-items: center;
}

.apexcharts-canvas {
  width: 100% !important;
  height: 100% !important;
}
</style>