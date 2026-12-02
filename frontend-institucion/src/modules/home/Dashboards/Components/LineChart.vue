<script setup lang="ts">
  import ListLoader from '@/common/ui/components/ListLoader.vue'

  const props = defineProps<{
    labels: string[]
    data: { series1: number[]; series2: number[] }
    title: string
    loader: boolean
    percentage: number
    visits: number
  }>()

  import { ref, watch } from 'vue'

  const series = ref([
    { name: 'Actual', data: props.data.series1 },
    { name: 'Anterior', data: props.data.series2 },
  ])

  const options = ref({
    chart: {
      id: 'vuechart-example',
      type: 'area',
      toolbar: {
        show: false,
      },
    },
    xaxis: {
      categories: props.labels,
      axisBorder: {
        show: false,
      },
      axisTicks: {
        show: false,
      },
    },

    legend: {
      position: 'top',
      horizontalAlign: 'right',
      markers: {
        width: 10,
        height: 10,
        radius: 12,
      },
      itemMargin: {
        horizontal: 10,
        vertical: 0,
      },
    },
    grid: {
      show: false,
    },
    dataLabels: {
      enabled: false,
    },
    stroke: {
      curve: 'smooth',
      width: 2,
    },
    responsive: [
      {
        breakpoint: 480,
        options: {
          chart: {
            width: 200,
          },
          legend: {
            position: 'bottom',
          },
        },
      },
    ],
  })

  watch(
    () => props.data,
    (newData) => {
      series.value = [
        { name: 'Actual', data: newData.series1 },
        { name: 'Anterior', data: newData.series2 },
      ]
      actualDayPercentage(newData)
    }
  )

  watch(
    () => props.labels,
    (newLabels) => {
      options.value = {
        ...options.value,
        xaxis: {
          categories: newLabels,
          axisBorder: {
            show: false,
          },
          axisTicks: {
            show: false,
          },
        },
      }
    }
  )
  const todayData = ref({ day: 0, percentage: 0 })
  const actualDayPercentage = (newData: any) => {
    const today = new Date().getDate() - 1
    const percentageDifference =
      ((newData.series1[today] - newData.series2[today]) /
        newData.series2[today]) *
      100
    console.log(percentageDifference)
    if (newData.series2[today] == 0 && newData.series1[today] != 0) {
      todayData.value = { day: newData.series1[today], percentage: 100 }
      return
    }
    if (newData.series1[today] == 0 && newData.series2[today] != 0) {
      todayData.value = { day: newData.series1[today], percentage: -100 }
      return
    }
    if (newData.series1[today] == 0 && newData.series2[today] == 0) {
      todayData.value = { day: newData.series1[today], percentage: 0 }
      return
    }
    todayData.value = {
      day: newData.series1[today],
      percentage: percentageDifference,
    }
    return
  }
</script>

<template>
  <div
    v-if="loader"
    class="flex h-full flex-col rounded-xl bg-white p-2 px-8 text-center text-gray-500 shadow-lg"
  >
    <ListLoader :loading="loader"></ListLoader>
  </div>
  <div
    v-if="!loader"
    class="relative h-full rounded-xl bg-white p-2 px-8 text-center text-gray-500 shadow-lg"
  >
    <div class="mt-2 pb-3 text-left text-lg font-semibold">
      <div class="w-fit">
        {{ title }}
      </div>
      <hr class="my-4 border-t border-gray-300" />
    </div>
    <div class="absolute left-[6rem]">
      <div class="visitas">
        <span class="numero">{{ props.visits }}</span>
        <div style="display: grid">
          <span
            class="porcentaje"
            :style="{
              backgroundColor:
                props.percentage === 0
                  ? '#e0e0e0'
                  : props.percentage > 0
                  ? '#e6ffe6'
                  : '#ffe6e6',
              color:
                props.percentage === 0
                  ? '#757575'
                  : props.percentage > 0
                  ? '#388e3c'
                  : '#d32f2f',
              fontSize: '0.9rem',
              fontWeight: 'bold',
              padding: '0.2rem 0.5rem',
              borderRadius: '1rem',
            }"
          >
            {{ props.percentage.toFixed(2) }}%
          </span>
          <span class="descripcion text-xs">visitas en el mes</span>
        </div>
      </div>
    </div>
    <div class="absolute left-[20rem]">
      <div class="visitas">
        <span class="numero">{{ todayData.day }}</span>
        <div style="display: grid">
          <span
            class="porcentaje"
            :style="{
              backgroundColor:
                todayData.percentage === 0
                  ? '#e0e0e0'
                  : todayData.percentage > 0
                  ? '#e6ffe6'
                  : '#ffe6e6',
              color:
                todayData.percentage === 0
                  ? '#757575'
                  : todayData.percentage > 0
                  ? '#388e3c'
                  : '#d32f2f',
              fontSize: '0.9rem',
              fontWeight: 'bold',
              padding: '0.2rem 0.5rem',
              borderRadius: '1rem',
            }"
          >
            {{ todayData.percentage.toFixed(2) }}%
          </span>
          <span class="descripcion text-xs">visitas en el día</span>
        </div>
      </div>
    </div>
    <div class="chart-container">
      <apexchart
        height="100%"
        width="100%"
        type="area"
        :options="options"
        :series="series"
      ></apexchart>
    </div>
  </div>
</template>

<style>
  .visitas {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-family: Arial, sans-serif;
  }

  .numero {
    font-size: 2rem;
    font-weight: bold;
    color: #000;
  }

  .descripcion {
    color: #333;
  }

  .apexcharts-legend-series {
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
  }

  .vue-apexcharts {
    width: 100% !important;
  }
</style>
