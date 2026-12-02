<template>
    <div
          v-if="loader"
          class="flex h-full flex-col  p-2 px-8 text-center text-gray-500 shadow-lg" style="font-family: 'inter';"
      >
          <ListLoader :loading="loader"></ListLoader>
      </div>
      <div class="popular-institutions h-full  p-2 px-8 text-center text-gray-500 shadow-lg" v-if="!loader">
        <div class="mt-2  text-left text-md font-semibold text-[16px]">
        <div class="w-fit" style="
      gap: 4px;
      align-items: center;
      display: flex;
  ">
          {{ title }}
        </div>
        <hr class="my-4 border-t border-gray-300">
      </div>
      <div class="elements-container" style="display: flex;">
        <div class="map-container" style="flex-basis: 40%;">
        <RadarChart
         :data="data.map((item) => item.time)"
         :labels="data.map((item) => getMonthName(item.month))"
          ></RadarChart>
        </div>
        <div class="table-container" style="flex-basis: 60%;">
            <table class="w-full table-auto">
          <thead>
            <tr class="text-left border-b">
              <th class="py-2 text-center">MES</th>
              <th class="py-2 text-center">VISITAS</th>
              <th class="py-2 text-center">HORAS</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(institution, index) in paginatedInstitutions" :key="index" class="border-b hover:bg-gray-50">
              <td class="py-3" style="text-align: left;white-space: nowrap;overflow: hidden;text-overflow: ellipsis;">
                <div class="flex items-center">
                  <span
                    class="w-6 h-6 rounded-full mr-2"
                    :style="{ backgroundColor: institution.iconBackground,textAlign: 'center', lineHeight: '1.5',alignContent: 'center' }"
                  ><i class="bi bi-calendar-event" :style=" {color:institution.iconColor}"></i></span>
                  <div>
                    <span class="font-medium">{{ index + 1 }}. {{ getMonthName(institution.month) }}</span>
                  </div>
                </div>
              </td>
              <td class="py-3" style="display: flex;justify-content: space-evenly;">
                <span class="font-semibold">{{ institution.visits }}</span>

              </td>
              <td class="py-3">{{ institution.hoursCount }}</td>
            </tr>
          </tbody>
        </table>
        </div>
      </div>
        
      </div>
    </template>
    
    <script setup lang="ts">
  import { ref, computed, watch } from 'vue';
  import { hoursReadLastMonths} from '../models';
  import ListLoader from '@/common/ui/components/ListLoader.vue'
  import RadarChart from './RadarChart.vue';
    const loading = ref(false)
    const dbSource = ref('')
  const props = defineProps<{
      data: hoursReadLastMonths[];
      loader: boolean;
      title:string;
      value: string;
    chartData:{ month: number;iconColor: string;iconBackground:string; visits: number; hoursCount:number; }[]
    }>()
  const id = ref()
  
  const loadingTwo = ref(false)
  const open=ref(false)
  const openTwo = ref(false)
  const currentPage = ref(1);
  const dataCount=ref();
  const itemsPerPage = ref(6);
  const setValuesMore = () => {
      openTwo.value = true
    }
    const change = (rowId: number) => {
      id.value = rowId
      openTwo.value = false
      open.value = true
      
    }
     watch(() => props.chartData, (newData) => {
      dataCount.value=newData;
     });
  const paginatedInstitutions = computed(() => {
      const start = (currentPage.value - 1) * itemsPerPage.value;
      const end = start + itemsPerPage.value;
      return props.chartData.slice(start, end);
  });
  
  const totalPages = computed(() => {
      return Math.ceil(props.chartData.length / itemsPerPage.value);
  });
  const getMonthName = (month: number) => {
    const months = [
      'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
      'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ];
    return months[month - 1] || '';
  };
    </script>
    
    <style scoped>
    /* No custom styles needed as Tailwind CSS is handling everything */
    </style>
    