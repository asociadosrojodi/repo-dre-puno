<script setup lang="ts">
  import ListLoader from '@/common/ui/components/ListLoader.vue'
  import { ref, watch } from 'vue'
  const open = ref(false)
  const openTwo = ref(false)
  const props = defineProps<{
    labels: string[]
    data: (number|String)[]
    title: string
    loader: boolean
  }>()
  const iconColors=['#F4511E','#5E35B1','#FF4081']
  const id = ref()
  const change = (rowId: number) => {
    id.value = rowId
    openTwo.value = false
    open.value = true
  }
  const series = ref([{ name: 'Libros', data: props.data }])

  const options = ref({
  chart: {
    id: 'vuechart-example',
    type: 'bar',
    height: 200,
    toolbar:{
        show:false
    }
  },
  plotOptions: {
    bar: {
      distributed: true
    }
  },
  colors:iconColors,
  xaxis: {
    categories: props.labels,
    labels:{
        rotate:0,
        style:{
            fontSize:'9px',
        },
        formatter: function(val: string) {
            return val.length > 15 ? val.substring(0, 15) + '...' : val;
        }
    }
  },
  yaxis:{
    show:false,
    max: Math.max(...props.data as number[])
  },
  grid: {
    show: false,
  },
  legend: {
    position: 'bottom' ,
    show: false
  },
  dataLabels: {
    enabled: false 
  },
  responsive: [{
    breakpoint: 480,
    options: {
      chart: {
        width: 200,
      },
      legend: {
        position: 'bottom' 
      }
    }
  }]
})

    
    watch(() => props.data, (newData) => {
  series.value = [{ name: 'Libros', data: newData }]
})

watch(() => props.labels, (newLabels) => {
  options.value = {
    ...options.value,
    xaxis: {
        categories: newLabels,
        labels: {
            rotate:0,
            style:{
                fontSize:'9px',
            },
            formatter: function(val: string) {
                return val.length > 15 ? val.substring(0, 15) + '...' : val;
            }
        }
    }
  }
})
  
  
</script>

<template>
  <div
    v-if="loader"
    class=" border border-gray-300 text-center text-gray-500 shadow-lg"
  >
    <ListLoader :loading="loader"></ListLoader>
  </div>
  <div
    v-if="!loader"
    class="flex  flex-col rounded-xl p-2 px-8 text-center text-gray-500 " style="height: 80%;"
  >
    <div class="chart-container" style="height: 100%;">
      <apexchart
        height="70%"
        width="100%"
        type="bar"
        :options="options"
        :series="series"
      ></apexchart>
    </div>
  </div>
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