<script setup lang="ts">
  import ListLoader from '@/common/ui/components/ListLoader.vue'
  import { ref, watch } from 'vue'
  const props = defineProps<{
    data: { categoryId: number; name: string; value: number }[]
    title: string
    loader: boolean
  }>()
  const iconColors=['#F4511E','#0288D1','#9575CD','#FF4081','#66BB6A','#5C6BC0','#4DB6AC','#EF5350']

  const series = ref([{ name: 'Libros', data: props.data.map((item)=>item.value) }])
  const labels=ref(props.data.map((item)=>item.name))

  const options = ref({
  chart: {
    id: 'vuechart-example',
    type: 'bar',
    height: 400,
    toolbar:{
        show:false
    },
  },
  plotOptions: {
    bar: {
      distributed: true,
      horizontal: true,
    }
  },
  colors:iconColors,
  xaxis: {
    categories: labels,
    position: 'top',
  },
  yaxis:{
    labels:{
       show:false
    }
  },

  legend: {
    position: 'top' ,
    show: true,
    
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
      var newLabels: string[]= []
      var newDatas: number[]=[]
      newData.forEach((item,index)=>{
        newLabels.push(item.name)
        newDatas.push(item.value)
      })
      options.value = {
    ...options.value,
    xaxis: {
        categories: newLabels,
        position: 'top',
    }
  }
  series.value = [{ name: 'Libros', data: newDatas }]
})
  
  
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
        {{ title }}  
      </div>
    </div>
    <hr class="my-4 border-t border-gray-300">
    <div class="myScroll ml-6">
    <div class="chart-container">
      <apexchart
        height="100%"
        width="100%"
        type="bar"
        :options="options"
        :series="series"
      ></apexchart>
    </div>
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