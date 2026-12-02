<script setup lang="ts">
  import ListLoader from '@/common/ui/components/ListLoader.vue'
  import { ref, watch } from 'vue';

  const props = defineProps<{
    labels: string[]
    data: number[]
    title: string
    loader: boolean
  }>()

  const options = ref({
    chart: {
      id: 'vuechart-example',
    },
    xaxis: {
      categories: props.labels,
      group: {
        style: {
          fontSize: '10px',
          fontWeight: 700,
        },
        groups: [{ title: 'Días del mes', cols: props.labels.length ?? 1 }],
      },
    },
    yaxis: {
      title: {
        text: 'Cantidad de visitas',
      },
    },
  })

  const series = ref([
    {
      name: 'Visitas',
      data: props.data,
    },
  ])

  watch(
    () => props.labels,
    (newLabels) => {
      options.value.xaxis.categories = newLabels
      options.value.xaxis.group.groups = [
        { title: 'Días del mes', cols: newLabels.length ?? 1 },
      ]
    }
  )

  watch(
    () => props.data,
    (newData) => {
      series.value = [
        {
          name: 'Visitas',
          data: newData,
        },
      ]
    }
  )

</script>

<template>
  <div
    v-if="loader"
    class="flex h-full flex-col rounded-xl border border-gray-300 p-2 px-8 text-center text-gray-500 shadow-lg"
  >
    <ListLoader :loading="loader"></ListLoader>
  </div>
  <div
    v-if="!loader"
    class="flex h-full flex-col rounded-xl border border-gray-300 p-2 px-8 text-center text-gray-500 shadow-lg"
  >
    <div class="mt-2 pb-3 text-left text-lg font-semibold">
      <div class="w-fit after:block after:h-0.5 after:w-1/2 after:bg-blue-900">
        {{ title }}
      </div>
    </div>
    <apexchart
      height="400"
      width="98%"
      type="bar"
      :options="options"
      :series="series"
    ></apexchart>
  </div>
</template>
